import json,numpy as np,onnx,onnxruntime as ort,time
from onnx import helper as h,numpy_helper as nh,TensorProto as T
from PIL import Image
D='node_modules/@upscalerjs/esrgan-thick/models/x4/';m=json.load(open(D+'model.json'));L=m['modelTopology']['model_config']['config']['layers'];W={}
for g in m['weightsManifest']:
    b=b''.join(open(D+p,'rb').read() for p in g['paths']);o=0
    for w in g['weights']:
        n=int(np.prod(w['shape']));q=w.get('quantization');dt=np.dtype(q['dtype'] if q else w['dtype']);a=np.frombuffer(b,dt,n,o);o+=n*dt.itemsize
        if q:a=a.astype('f4')*q['scale']+q['min'] if 'scale' in q else a.astype('f4')
        W[w['name']]=a.astype('f4').reshape(w['shape'])
N=[];I=[];out={}
for l in L:
    c=l['config'];n=l['name'];i=[x[0] for x in l['inbound_nodes'][0]] if l['inbound_nodes'] else []
    k=l['class_name']
    if k=='InputLayer':inp=n
    elif k=='Conv2D':
        K=[v for a,v in W.items() if a.split('/')[-2]==n and 'kernel' in a][0];B=[v for a,v in W.items() if a.split('/')[-2]==n and 'bias' in a]
        assert c['padding']=='same' and c['strides']==[1,1];I.append(nh.from_array(K.transpose(3,2,0,1),n+'k'));I+= [nh.from_array(B[0],n+'b')] if B else [];p=K.shape[0]//2
        a=c['activation'];N.append(h.make_node('Conv',i+[n+'k']+([n+'b'] if B else []),[n if a=='linear' else n+'_'],pads=[p]*4))
        if a!='linear':assert a=='relu',a;N.append(h.make_node('Relu',[n+'_'],[n]))
    elif k=='Activation':assert c['activation']=='relu';N.append(h.make_node('Relu',i,[n]))
    elif k=='Concatenate':N.append(h.make_node('Concat',i,[n],axis=1))
    elif k=='Add':N.append(h.make_node('Sum',i,[n]))
    elif k=='MultiplyBeta':I.append(nh.from_array(np.array(c['beta'],'f4'),n+'k'));N.append(h.make_node('Mul',i+[n+'k'],[n]))
    else:print(l);N.append(h.make_node('DepthToSpace',i,[n],blocksize=4,mode='DCR'))
    last=n
print(L[-1],m['modelTopology']['model_config']['config']['output_layers'])
last=m['modelTopology']['model_config']['config']['output_layers'][0][0]
g=h.make_graph(N,'g',[h.make_tensor_value_info(inp,T.FLOAT,[1,3,None,None])],[h.make_tensor_value_info(last,T.FLOAT,[1,3,None,None])],I)
onnx.save(h.make_model(g,opset_imports=[h.make_opsetid('',13)],ir_version=8),'x4.onnx')
