import React from 'react';
import {createRoot} from 'react-dom/client';
import {Input,Select,DatePicker,Tag,DataTable,Button,MtoneProvider,AutoComplete,TreeSelect,Cascader,TagToggleGroup} from '../../packages/mtone/src';
import '../../packages/mtone/dist/styles.css';
const options=Array.from({length:8},(_,i)=>({value:String(i),label:'Label '+i}));
createRoot(document.getElementById('root')!).render(<><MtoneProvider locale="en"><main style={{width:'min(300px,100%)',display:'grid',gap:12}}>
<Button>Before fields</Button>
<Input aria-label="Input" placeholder="Input"/><Input.Search aria-label="SearchInput"/>
<Select label="Select" options={options}/><Select mode="multiple" label="Multiple Select" options={options} defaultValue={['0']}/>
<Input.Number label="NumberInput" defaultValue={2} min={0} max={5000}/><Input.Number label="Wide digits" defaultValue={2} minDigits={5}/><DatePicker label="DatePicker"/>
<DataTable columns={[{key:'title',title:'Title',filterable:true}]} data={[{id:'1',title:'One'}]} rowKey="id"/>
<section data-case="error"><Input aria-label="Error" aria-invalid/><Select label="Error select" aria-invalid options={options}/><Select mode="multiple" label="Error multi" aria-invalid options={options}/></section>
<section data-case="disabled"><Input disabled/><Select disabled options={options}/><Select mode="multiple" disabled options={options}/><Input.Number disabled/></section>
<section data-case="wrap" style={{width:180}}><Select mode="multiple" label="Many labels" options={options} defaultValue={options.map(o=>o.value)}/></section>
<AutoComplete options={options}/><TreeSelect items={[]}/><Cascader options={[]}/><TagToggleGroup options={options}/>
<Input aria-label="Small input" controlSize="sm"/><Input aria-label="Large input" controlSize="lg"/>
<Input.Password aria-label="Small password" controlSize="sm"/>
<Input.TextArea aria-label="Textarea"/>
<section data-case="date-sizes">
  <DatePicker size="sm" label="Small date"/>
  <DatePicker size="lg" label="Large date"/>
</section>
<section data-case="tag-modes">
  <Tag data-testid="small-tag" size="sm" variant="outlined" color="#8a55a6">Small</Tag>
  <Tag data-testid="medium-tag" size="md" tone="processing">Medium</Tag>
  <Tag data-testid="large-tag" size="lg" variant="solid" color="#2563ad" href="/tag-link" closable closeLabel="Dismiss link tag">Large</Tag>
  <Tag.Checkable checked>Checked</Tag.Checkable>
</section>
</main></MtoneProvider><section data-case="unscoped"><Button>Unscoped</Button><Input/><Select options={options}/><Input.Number/></section></>);
