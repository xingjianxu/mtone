import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Folder, Home } from 'lucide-react';
import { Breadcrumb, MtoneProvider } from '../../packages/mtone/src';
import '../../packages/mtone/src/styles.css';
import RouteDemo from '../../apps/docs/secondary-demos/breadcrumb-from-route';
function App() {
 const routeDemo = new URLSearchParams(location.search).has('from-route');
 const [selected,setSelected]=useState('none');
 if (routeDemo) return <MtoneProvider><RouteDemo /></MtoneProvider>;
 return <MtoneProvider><main style={{padding:16,maxWidth:500}}>
 <Breadcrumb aria-label="Demo" items={[
  {label:null,icon:<Home/>,href:'#home','aria-label':'Home'},
  {label:'Projects',href:'#projects',menu:{onSelect:setSelected,items:[{key:'one',label:'One'},{key:'disabled',label:'Disabled',disabled:true},{key:'nested',label:'Nested',children:[{key:'child',label:'Child'}]}]}},
  {label:'Current'}
 ]}/>
 <Breadcrumb aria-label="Spacing" items={[
  {label:"Root",href:"#root",icon:<Home/>},
  {label:"Library",icon:<Folder/>,menu:{items:[{key:"docs",label:"Documents"}]}},
  {label:"Action",onClick:()=>{}},
  {label:"Plain"},
  {label:"Unavailable",href:"#disabled",disabled:true},
  {label:"End"}
 ]}/>
 <p role="status">{selected}</p><button>Outside</button>
 <Breadcrumb aria-label="Long" items={[{label:'VeryLongProjectNameWithoutSpacesThatMustWrapInsideTheNarrowViewport',menu:{items:[{key:'x',label:'Option'}]}},{label:'Last'}]}/>
 </main></MtoneProvider>;
}
createRoot(document.getElementById('root')!).render(<App/>);
