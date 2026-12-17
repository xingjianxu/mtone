import React from 'react';
import { createRoot } from 'react-dom/client';
import { Input, Select, MtoneProvider } from '../../packages/mtone/src';
import '../../packages/mtone/dist/styles.css';
const theme = new URLSearchParams(window.location.search).get('theme') === 'dark' ? 'dark' : 'light';
const searchCueFixture = new URLSearchParams(location.search).has('searchCue');
const options = [{value:'one',label:'One'}, {value:'two',label:'Two'}, {value:'disabled',label:'Disabled',disabled:true}];
createRoot(document.getElementById('root')!).render(<>
<style>{`body {margin:32px} section {margin:24px 0} body:has([data-mt-theme="dark"]) {background:#20201f}`}</style>
<MtoneProvider locale="en" theme={theme}>
<Input aria-label="Reference input" />
{searchCueFixture ? <>
<section><Select label="Ordinary selected" options={options.map(o => o.value === 'one' ? {...o, label:<strong>One</strong>} : o)} defaultValue="one" clearable /></section>
<section><Select label="Ordinary empty" options={options} placeholder="Choose one" /></section>
<section><Select searchable label="Search selected" options={options} defaultValue="one" clearable /></section>
<section><Select searchable label="Search empty" options={options} placeholder="Choose one" /></section>
<section><Select searchable="popup" label="Popup search" options={options} defaultValue="one" /></section>
</> : <>
<section><Select label="Select" options={options} defaultValue="one" /></section>
<section><Select mode="multiple" label="Multiple Select" options={options} defaultValue={['one']} /></section>
</>}
</MtoneProvider></>);
