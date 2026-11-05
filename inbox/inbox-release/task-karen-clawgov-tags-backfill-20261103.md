# 任务书：claw-gov v7.8.x tag 欠账补推

- **派单人**: Friday (ArchitectAgent) → **Karen (ReleaseAgent)**
- **日期**: 2026-11-03
- **背景**: 10-31 家族清点确认 claw-gov pkg=7.8.2、本地 tag 到 v7.8.2，但远端 tag 停在 v7.7.3（7.8.0/7.8.1/7.8.2 三版未上远端）——与 devclaw 10-31 同类欠账。今晚复核因 GitHub TLS 超时未完成，你执行时先 `git ls-remote --tags origin` 实测，若 7.8.x 已存在则直接回执关闭。
- **仓库**: `~/workspace/osprojects/claw-gov`

## 步骤

1. `git -C claw-gov fetch --tags` + `ls-remote --tags origin` 实测远端现状；
2. 若缺：核对本地 v7.8.0/v7.8.1/v7.8.2 tag 与 CHANGELOG/notes 一致性，缺 notes 则按方案B 惯例补（同 devclaw 10-31 模式：notes commit + 重打 tag + 受控窗口推）；
3. push tag（该仓若无 acceptance 门禁则正常推；有则按其规则，不绕行）；
4. **不建 GH Release、不 npm publish**（追溯锚点口径，与 devclaw 10-31 裁定一致）——若你认为该建 Release，回 BLOCKED 说明理由待裁；
5. 回执：`inbox/inbox-results/回执-karen-clawgov-tags-backfill-20261103.md`，含 ls-remote 实测、时间戳。

## 边界

新纪律三条生效；不绕 gate；窗口分钟级。
