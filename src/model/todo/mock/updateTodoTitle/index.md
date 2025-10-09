# mockUpdateTodoTitle

updateTodoTitleアクションのモック実装。

## 機能

- mockTodosから指定されたIDで検索
- タイトルを更新してupdatedAtを現在時刻に設定
- 見つからない場合はエラーをthrow

## シグネチャ

```ts
mockUpdateTodoTitle(id: number, title: string): Promise<Todo>
```
