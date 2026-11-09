# ADR-001: AgentRole 分类法倒置(治理层语义模型去上层化)

- **状态**: Proposed(2026-11-09,Jarvis 起草,待 Peter 终审)
- **关联**: ADR-FAM-001(依赖方向铁律);ADR-301(matrixclaw,受控进化审批模型)
- **标签**: dependency-direction, governance, role-model

## 背景

`src/tools/substage-enforcer/types.ts:2-3`:

```ts
/** v7.5.0: Unified AgentRole naming (aligned with DevClaw v9.0.0-rc.8 taxonomy) */
/** v7.7.0: + Releaser (devclaw ADR-008 canonical Role alignment, T43a) */
```

claw-gov 是治理中间层,其 `AgentRole` 语义模型(角色分类法)却以上层应用 devclaw 的分类法为对齐基准——**中间层的语义词汇表来自某个具体上层应用**,这是 ADR-FAM-001 三档耦合中最实质的一档(第 3 档,语义对齐)。permission-matrix 已有多 host 兼容意识("untyped hosts passing devclaw's lowercase executors are not misblocked"),但角色分类法本身仍是单 host 对齐。

## 决策

**倒置:治理层定义通用角色接口,devclaw 分类法降级为兼容映射表。**

1. **治理自治词汇表**:claw-gov 自有 `GovRole` 通用接口(按治理语义定义,如 `implementer / verifier / releaser / auditor / coordinator`,以治理职责而非 devclaw 组织结构为轴);
2. **映射表模式**:devclaw v9 taxonomy → `GovRole` 的映射收进 `src/adapters/devclaw-role-map.ts`(白名单目录),与 permission-matrix 既有的 lowercase 别名兼容做法同款;
3. **对齐声明降级**:types.ts 注释改为"GovRole 为治理层自治词汇;devclaw 对齐映射见 adapters/devclaw-role-map";
4. **行为锁**:substage-enforcer 现有强制语义(v7.5.0/v7.7.0/v7.8.1 各版本锁)保持逐字节等价——倒置的是词汇来源,不是执行规则。

## 理由

- 这是三处改造中唯一的**语义级**违规:角色词汇被上层污染后,任何新 host 都必须先"说 devclaw 话"才能被治理——治理层失去中立性,与 gov 作为 L1-L6 通用管道的定位直接冲突。
- permission-matrix 已示范正确做法(多 host 兼容映射),本 ADR 是把同一纪律补齐到角色模型。
- devclaw ADR-008 的 Releaser 等概念**不丢失**,只是换了住处(映射表)。

## 后果

- 正面:gov 语义模型中立化,治理词汇可独立演进;devclaw 升级(如 v10 改分类法)只动映射表,不动治理核心。
- 负面:一次内部类型重命名(`AgentRole` → `GovRole` + alias 过渡);devclaw 侧引用 gov 角色名的调用点需跟随 alias。
- 防护:ADR-FAM-001 门禁防回潮;行为锁测试防语义漂移。

## 备选(否决)

- **维持 devclaw 对齐(等 devclaw 稳定再说)**:治理中立性是 gov 的存在理由,推迟=债务复利,否决。
- **把 devclaw 分类法抽成独立 npm 包供两侧依赖**:新增跨仓依赖,违背家族 vendored + drift locks 纪律,否决。

## 迁移步骤

1. 定义 `GovRole` 接口 + 五个治理语义角色;
2. 建 `src/adapters/devclaw-role-map.ts`(v9.0.0-rc.8 taxonomy → GovRole,lowercase alias 一并收编);
3. substage-enforcer/permission-matrix 切换到 `GovRole`(alias 过渡一个版本);
4. 行为锁测试全量通过 + ADR-FAM-001 门禁通过。
