/**
 * TODO コメントに JIRA チケット番号を必須にするルール
 *
 * OK: // TODO(PROJ-123): リトライ処理を追加する
 *     // TODO: PROJ-123 リトライ処理を追加する
 * NG: // TODO: リトライ処理を追加する
 *     // todo(PROJ-123) ...   ← 小文字の todo も NG（表記を統一するため）
 *
 * オプション:
 *   terms:       チェック対象のキーワード（既定: ["TODO"]）
 *   projectKeys: 許可する JIRA プロジェクトキー（既定: 制限なし）
 */
export default {
  meta: {
    type: "suggestion",
    docs: { description: "TODO コメントに JIRA チケット番号を必須にする" },
    schema: [
      {
        type: "object",
        properties: {
          terms: { type: "array", items: { type: "string" } },
          projectKeys: { type: "array", items: { type: "string" } },
        },
        additionalProperties: false,
      },
    ],
    messages: {
      missingTicket:
        '"{{term}}" コメントには JIRA チケット番号が必要です。例: {{term}}({{example}}): 説明',
    },
  },
  create(context) {
    const options = context.options[0] ?? {};
    const terms = options.terms ?? ["TODO"];
    const projectKeys = options.projectKeys;
    const key = projectKeys?.length
      ? `(?:${projectKeys.join("|")})`
      : "[A-Z][A-Z0-9]+";
    const ticket = `${key}-\\d+`;
    const example = `${projectKeys?.[0] ?? "PROJ"}-123`;

    return {
      Program() {
        for (const comment of context.sourceCode.getAllComments()) {
          for (const term of terms) {
            // 大文字小文字を問わずキーワードを検出
            const finder = new RegExp(`\\b${term}\\b`, "gi");
            // 正しい書式: TODO(PROJ-123) / TODO: PROJ-123 / TODO PROJ-123
            const valid = new RegExp(
              `${term}\\s*(?:\\(\\s*${ticket}\\s*\\)|:?\\s*${ticket}\\b)`,
              "y",
            );
            for (const m of comment.value.matchAll(finder)) {
              valid.lastIndex = m.index;
              if (!valid.test(comment.value)) {
                context.report({
                  loc: comment.loc,
                  messageId: "missingTicket",
                  data: { term, example },
                });
              }
            }
          }
        }
      },
    };
  },
};
