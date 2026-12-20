import tseslint from "typescript-eslint";
import requireJiraTodo from "./eslint-rules/require-jira-todo.js";

export default tseslint.config(
  { ignores: ["node_modules/**", "dist/**", "eslint-rules/**"] },
  ...tseslint.configs.recommended,
  {
    plugins: {
      local: { rules: { "require-jira-todo": requireJiraTodo } },
    },
    rules: {
      // To-Do コメントに JIRA チケット番号を必須にする
      // 特定のプロジェクトだけ許可する場合: { projectKeys: ["PROJ"] }
      // 対象キーワードを増やす場合は terms オプションに配列で指定
      "local/require-jira-todo": "error",
    },
  },
);
