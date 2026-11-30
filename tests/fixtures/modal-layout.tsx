import React from "react";
import { createRoot } from "react-dom/client";
import { Dialog, ConfirmDialog, Drawer } from "../../packages/mtone/src/interactive";
import { MtoneProvider, Button, Input, Form } from "../../packages/mtone/src/basic";
import "../../packages/mtone/dist/styles.css";
const params = new URLSearchParams(location.search);
const mode = params.get("mode");
const placement = params.get("placement");
const side = placement === "left" || placement === "right" || placement === "top" || placement === "bottom" ? placement : undefined;
const title = mode === "empty" ? null : mode === "long" ? "这是一段跨越多行的知识库标题，需要保持与关闭按钮居中对齐，并且不能互相覆盖" : "新建知识库";
const footer = mode === "empty" ? null : <><Button>{mode === "wrap" ? "取消并保留当前所有未保存的编辑" : "取消"}</Button><Button variant="solid">{mode === "wrap" ? "确认创建并继续编辑当前知识库" : "创建"}</Button></>;
createRoot(document.getElementById("root")!).render(
  <MtoneProvider theme={params.get("theme") === "dark" ? "dark" : "light"}>
    <button id="outside-target">Outside focus target</button>
    {mode === "confirm" ? <ConfirmDialog defaultOpen title="确认操作" description="保持已有样式" /> : mode === "drawer" ? <Drawer defaultOpen placement={side} title="抽屉" footer={footer} resizable={params.has("resize") ? { min: 200, max: 430 } : false} mask={params.get("mask") === "false" ? false : params.get("mask") === "static" ? { dismissible: false } : true} keyboard={!params.has("noKeyboard")} unmountOnClose={!params.has("retain")}>
        内容
        {params.has("nested") && <Drawer title="子抽屉" trigger={<Button>打开子抽屉</Button>}>子内容</Drawer>}
      </Drawer> :
    <Dialog modal={params.get("modal") === "false" ? false : params.get("modal") === "true" ? true : undefined} defaultOpen title={title} description={mode === "empty" ? undefined : "为你的内容创建一个新的空间。"} footer={footer}>
      <Form.Item label="名称"><Input placeholder="输入知识库名称" /></Form.Item>
    </Dialog>}
  </MtoneProvider>,
);
