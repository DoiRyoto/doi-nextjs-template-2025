---
description: GitHub Pull Requestを作成する
---

<!-- Usage: /create-pull-request [issue番号] -->
<!-- Example: /create-pull-request 123 -->

{{#if prompt}}
Issue「#{{prompt}}」に基づいてGitHub Pull Requestを作成してください。
{{else}}
現在のブランチの変更内容に基づいてGitHub Pull Requestを作成してください。
{{/if}}

詳細な作業手順は `docs/tasks/create-pull-request.md` を参照し、その手順に従って作業を進めてください。
