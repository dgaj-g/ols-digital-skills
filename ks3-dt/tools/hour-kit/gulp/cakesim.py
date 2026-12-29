import random,statistics as st
def game(sd,A,P=.16,grow=(.1,.25),W0=2.5,SP=3.1,hic0=3):
    w=W0;pile=4;n=run=0;t=bite=hic=0
    while True:
        q=max(1.05,2.2-n*.024);dt=.42+q/2+.2+(random.random()<.12)*q
        t+=dt;h=min(hic,dt);hic-=h
        ev=max(A[0],A[1]-n*A[2]-max(0,pile-A[3])*A[4]);bite+=(dt-h)/ev
        while bite>=1: bite-=1;pile-=1
        if pile<=0:return n,t,'ate'
        d=abs(random.gauss(0,sd)*2*SP/q)
        if w-d<.12:return n,t,'miss'
        n+=1;pile+=1
        if d<P:
            run+=1;w=min(W0,w+grow[run>1])
            if run%3==0:hic=hic0
        else:run=0;w-=d
for A in[(.8,2.3,.02,4,.18),(.8,2.1,.018,4,.15),(.8,2.0,.015,4,.12)]:
  for name,sd in[('first go',.11),('careful',.085),('middling',.065),('good',.045),('great',.032)]:
    r=[game(sd,A) for _ in range(1500)];n=sorted(x[0] for x in r)
    print(A,name,'median',n[750],'90%',n[1350],'secs',round(st.median(x[1] for x in r)),'eaten%',round(100*sum(x[2]=='ate' for x in r)/1500), '>=12',round(100*sum(x>=12 for x in n)/1500),'>=25',round(100*sum(x>=25 for x in n)/1500))
