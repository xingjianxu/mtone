import React from 'react';import {render,screen} from '@testing-library/react';import {expect,test} from 'vitest';import {PageLayout,Splitter,SplitterLayout} from '../packages/mtone/src';
import {validateSplitterSize,splitterSizeToPixels,splitterControlledLayout,splitterLayoutsEqual,splitterPairTarget} from '../packages/mtone/src/splitter-utils';
test('converts only explicit supported units and rejects invalid dimensions',()=>{expect(splitterSizeToPixels(120,600)).toBe(120);expect(splitterSizeToPixels('25%',600)).toBe(150);expect(splitterSizeToPixels('12.5px',600)).toBe(12.5);for(const value of [-1,NaN,Infinity,'20','auto','-10%','20rem','9'.repeat(400)+'px'])expect(()=>validateSplitterSize(value as never,'test')).toThrow(/Splitter/);validateSplitterSize(undefined,'test');validateSplitterSize(0,'test');});
test('normalizes fully controlled layouts and checks cardinality and positive total',()=>{expect(splitterControlledLayout(['40%','60%'],['a','b'],594)).toEqual({a:40,b:60});expect(splitterControlledLayout([100,300],['a','b'],600)).toEqual({a:25,b:75});expect(()=>splitterControlledLayout([100],['a','b'],600)).toThrow(/every Panel/);expect(()=>splitterControlledLayout([0,0],['a','b'],600)).toThrow(/positive total/);expect(splitterLayoutsEqual({a:40,b:60},{a:40.0001,b:59.9999})).toBe(true);expect(splitterLayoutsEqual({a:40},{a:40,b:60})).toBe(false);});
test('rejects unsupported child elements and duplicate explicit panel ids',()=>{expect(()=>render(<Splitter><div/></Splitter>)).toThrow(/SplitterLayout\.Panel/);expect(()=>render(<Splitter><Splitter.Panel id="a"/><Splitter.Panel id="a"/></Splitter>)).toThrow(/unique/);});
test('rejects reversed same-unit constraints before mounting the resize engine',()=>{expect(()=>render(<Splitter><Splitter.Panel min={200} max={100}/><Splitter.Panel/></Splitter>)).toThrow(/min cannot exceed max/);});

test("rejects overflowing controlled totals",()=>{expect(()=>splitterControlledLayout([1e308,1e308],["a","b"],600)).toThrow(/Splitter/);});

const free = {min:15,max:100,collapsed:0,collapsible:true};
test('cycles pair endpoints without changing the pair total',()=>{expect(splitterPairTarget(70,.4,'first',free,free)).toEqual([0,70]);expect(splitterPairTarget(70,.4,'initial',free,free)).toEqual([28,42]);expect(splitterPairTarget(70,.4,'second',free,free)).toEqual([70,0]);});
test('respects collapsed rails and rejects endpoints outside neighbor bounds',()=>{expect(splitterPairTarget(100,.4,'first',{...free,collapsed:5},free)).toEqual([5,95]);expect(splitterPairTarget(100,.4,'first',free,{...free,max:70})).toBeNull();expect(splitterPairTarget(100,.4,'second',{...free,max:70},free)).toBeNull();});
test('clamps initial pair proportions within feasible expanded limits',()=>{expect(splitterPairTarget(100,.1,'initial',{...free,min:25},free)).toEqual([25,75]);expect(splitterPairTarget(100,.9,'initial',free,{...free,min:30})).toEqual([70,30]);expect(splitterPairTarget(20,.5,'initial',free,free)).toBeNull();});
test('retains an initially collapsed ratio and rejects nonfinite pair targets',()=>{expect(splitterPairTarget(100,0,'initial',free,free)).toEqual([0,100]);expect(splitterPairTarget(Infinity,.5,'initial',free,free)).toBeNull();});

test("PageLayout keeps both Splitter edges with or without its outer frame", () => {
  const { rerender } = render(<PageLayout title="Notes" sidebar="Folders" sidebarResize>Draft</PageLayout>);
  const getSeparator = () => screen.getByRole("separator");
  expect(getSeparator()).toHaveClass("mt-splitter-separator-bordered");
  expect(getSeparator()).not.toHaveClass("mt-splitter-separator-line");

  rerender(<PageLayout bordered={false} title="Notes" sidebar="Folders" sidebarResize={{ separatorBordered: false }}>Draft</PageLayout>);
  expect(getSeparator()).toHaveClass("mt-splitter-separator-bordered");
});

test("standalone Splitter can still opt in to the single line", () => {
  render(<Splitter separatorVariant="line" separatorBordered><Splitter.Panel/><Splitter.Panel/></Splitter>);
  expect(screen.getByRole("separator")).toHaveClass("mt-splitter-separator-line");
  expect(screen.getByRole("separator")).not.toHaveClass("mt-splitter-separator-bordered");
});

test("quiet uses the single centered line and keeps the original default available", () => {
  const { rerender } = render(<Splitter separatorVariant="quiet" separatorBordered><Splitter.Panel/><Splitter.Panel/></Splitter>);
  const separator = screen.getByRole("separator");
  expect(separator).toHaveClass("mt-splitter-separator-line", "mt-splitter-separator-quiet");
  expect(separator).not.toHaveClass("mt-splitter-separator-bordered");
  expect(separator.querySelector(".mt-splitter-grip")).toHaveAttribute("aria-hidden", "true");

  rerender(<Splitter separatorBordered><Splitter.Panel/><Splitter.Panel/></Splitter>);
  expect(separator).toHaveClass("mt-splitter-separator-bordered");
  expect(separator).not.toHaveClass("mt-splitter-separator-quiet");
});

test("exports SplitterLayout with the original Splitter and Panel identities", () => {
  expect(SplitterLayout).toBe(Splitter);
  expect(SplitterLayout.Panel).toBe(Splitter.Panel);
  render(<SplitterLayout><SplitterLayout.Panel id="new">Left</SplitterLayout.Panel><Splitter.Panel id="legacy">Right</Splitter.Panel></SplitterLayout>);
  expect(screen.getByRole("separator")).toBeInTheDocument();
  expect(screen.getByText("Right")).toBeInTheDocument();
});
