import { Button, Drawer } from "../../../packages/mtone/src";

export default function Demo() {
  return (
    <Drawer
      title="项目详情"
      size="lg"
      push={{ distance: 120 }}
      trigger={<Button>打开项目</Button>}
    >
      <p>打开子抽屉后，父抽屉向内退让，关闭后恢复。</p>
      <Drawer title="成员权限" size="sm" trigger={<Button>编辑成员</Button>}>
        子抽屉打开时按 Escape，只会关闭当前层。
      </Drawer>
    </Drawer>
  );
}
