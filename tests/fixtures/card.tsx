import React from 'react';import {createRoot} from 'react-dom/client';import {Card,Button,Avatar,MtoneProvider,CheckCard,Collapse,Panel,HoverCard,MtoneScope} from '../../packages/mtone/src';import '../../packages/mtone/dist/styles.css';
function Demo(){const [loading,setLoading]=React.useState(false);const [tab,setTab]=React.useState('overview');const [count,setCount]=React.useState(0);return <><Card data-testid="standalone" title="Standalone" style={{width:300}}>Without provider</Card><MtoneProvider locale="en" tokens={{'--mt-bg':'#fafafa'}}><main style={{maxWidth:680,margin:'auto',display:'grid',gap:16}}>
<section data-testid="note-cards" style={{display:"grid",gridTemplateColumns:"repeat(2,minmax(0,1fr))",gap:12}}>
  <Card data-testid="note-yellow" hoverable background="yellow" title="Reading"><Button variant="ghost">Open note</Button></Card>
  <Card data-testid="note-blue" background="blue">Blue note<Card data-testid="note-nested">Plain nested</Card></Card>
  <Card data-testid="note-green" hoverable background="green">Green note</Card>
  <Card data-testid="note-pink" background="pink" variant="borderless">Pink note</Card>
</section>
<MtoneScope theme="dark"><Card data-testid="note-dark" background="yellow">Dark note</Card></MtoneScope>
<MtoneScope theme="system"><Card data-testid="note-system" background="yellow">System note</Card></MtoneScope>
<Card data-testid="multi-line-header" title={<span>First line<br/>Second line</span>}>Wrapped title</Card>
<Card data-testid="plain">Plain content</Card><Card data-testid="legacy" style={{padding:8}}>Legacy content</Card><Card data-testid="bare-grid"><><Card.Grid>One</Card.Grid><Card.Grid hoverable={false}>Two</Card.Grid></></Card>
<div><Button onClick={()=>setLoading(x=>!x)}>Toggle loading</Button><span role="status">Actions {count}</span></div>
<Card data-testid="full" title="Knowledge workspace" htmlTitle="Workspace tooltip" extra={<Button onClick={()=>setCount(x=>x+1)}>More</Button>} cover={<img alt="Workspace cover" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='600' height='90'%3E%3Crect width='600' height='90' fill='%23edf0f2'/%3E%3C/svg%3E"/>} loading={loading} loadingLabel="Loading workspace" actions={[<Button key="save" onClick={()=>setCount(x=>x+1)}>Save</Button>,<Button key="share">Share</Button>]}><Card.Meta avatar={<Avatar name="AB"/>} title="Reading list" description="Compact, reusable knowledge cards"/></Card>
<Card data-testid="tabs" title="科研项目档案 CompanyKnowledgeWorkspaceWithAnUnbrokenTitle" activeTabKey={tab} onTabChange={setTab} tabList={[{key:'overview',label:'Overview'},{key:'activity',label:'Activity'},{key:'locked',label:'Locked',disabled:true}]} tabBarExtraContent={<Button onClick={()=>setTab('overview')}>Reset tab</Button>}>{tab==='overview'?'Overview body':'Activity body'}</Card>
<Card data-testid="collapsible-tabs" title="Collapsible tabs" collapsible tabList={[{key:"one",label:"Only tab"}]}>Foldable tab content</Card>
<Card data-testid="covered-tabs" title="Covered tabs" cover={<div>Cover</div>} tabList={[{key:"one",label:"Only tab"}]}>Covered tab content</Card>
<Card data-testid="custom-tab-divider" title="Custom divider" styles={{header:{borderBottomColor:"rgb(12, 34, 56)"}}} tabList={[{key:"one",label:"Only tab"}]}>Custom divider tab content</Card>
<Card data-testid="grid" title="Collections">{['Design','Writing','Research','Planning'].map(x=><Card.Grid key={x}><Button>{x}</Button></Card.Grid>)}</Card>
<Card data-testid="small-tab-grid" size="small" tabList={[{key:"grid",label:"Grid"}]}><Card.Grid>First grid</Card.Grid><Card.Grid>Second grid</Card.Grid></Card><Card data-testid="small" size="small" variant="borderless" type="inner" title="Small inner" extra={<span>Detail</span>}>Small content</Card>
<Card data-testid="styled" title="Styled" classNames={{body:'custom-card-body'}} styles={({props})=>({body:{padding:props.size==='small'?8:11}})}>Custom section styling</Card>
<section>
  <Card data-testid="small-collapsible" title="Collapsible" size="small" collapsible>Foldable content</Card>
  <CheckCard data-testid="check-md" title="Normal check card" />
  <CheckCard data-testid="check-sm" title="Small check card" size="sm" />
  <CheckCard data-testid="check-lg" title="Large check card" size="lg" />
  <Collapse data-testid="collapse-md" items={[{value:"item",label:"Normal section",content:"Normal content"}]} defaultValue={["item"]} />
  <Collapse data-testid="collapse-sm" size="sm" items={[{value:"item",label:"Small section",content:"Small content"}]} defaultValue={["item"]} />
  <Collapse data-testid="collapse-lg" size="lg" items={[{value:"item",label:"Large section",content:"Large content"}]} defaultValue={["item"]} />
  <Panel data-testid="top-panel" items={[{value:"tab",label:"Top panel",content:"Top tab content"}]} />
  <Panel data-testid="side-panel" tabPlacement="left" size="sm" items={[{value:"tab",label:"Side panel",content:"Side tab content"}]} />
  <HoverCard trigger={<a href="#preview">Preview card</a>} content="Preview card content" openDelay={0} />
  <MtoneProvider tokens={{"--mt-card-header-height":"48px","--mt-card-body-padding":"18px","--mt-card-body-padding-sm":"13px","--mt-check-card-body-padding-sm":"9px","--mt-collapse-body-padding":"11px","--mt-panel-body-padding":"14px","--mt-hover-card-body-padding":"15px"}}>
    <Card data-testid="theme-header" title="Scoped header">Theme override</Card>
    <Card data-testid="local-header" title="Local header" tokens={{headerHeight:40}}>Local override</Card>
    <Card data-testid="theme-plain">Scoped card</Card>
    <Card data-testid="theme-small" size="small">Scoped small card</Card>
    <Card data-testid="theme-local" tokens={{bodyPadding:7}}>Locally overridden card</Card>
    <CheckCard data-testid="theme-check" title="Scoped check card" size="sm" />
    <Collapse data-testid="theme-collapse" items={[{value:"item",label:"Scoped section",content:"Scoped content"}]} defaultValue={["item"]} />
    <Panel data-testid="theme-panel" items={[{value:"tab",label:"Scoped panel",content:"Scoped tab content"}]} />
    <HoverCard trigger={<a href="#scoped-preview">Scoped preview card</a>} content="Scoped preview card content" openDelay={0} />
  </MtoneProvider>
</section>
</main></MtoneProvider></>;}createRoot(document.getElementById('root')!).render(<Demo/>);
