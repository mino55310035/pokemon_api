# 無限スクロール実装手順書

## 概要
Intersection Observer APIを使用して、ポケモン一覧の無限スクロールを実装します。

---

## 実装手順

### 1. カスタムフックの作成（推奨）

**ファイル**: `src/hooks/useInfiniteScroll.ts`

#### 必要な機能
- ポケモンデータの管理（state）
- 現在のオフセット管理
- ローディング状態の管理
- 次のページがあるかの判定
- データ取得関数

#### 実装のポイント
```typescript
// 必要なstate
- pokemons: PokemonListItem[]      // ポケモンデータの配列
- offset: number                    // 現在のオフセット
- loading: boolean                  // ローディング状態
- hasMore: boolean                  // 次のページがあるか

// 必要な関数
- loadMore()                        // 追加データを取得する関数
```

#### データ取得ロジック
1. `PokemonApi.getPokemonList(20, offset)` を呼び出す
2. 取得したデータを既存の配列に追加
3. offset を 20 増やす
4. `response.next` が null なら `hasMore` を false にする

---

### 2. Intersection Observerの設定

**ファイル**: `src/hooks/useInfiniteScroll.ts` または `src/components/PokemonList.tsx`

#### 必要な処理
1. **番兵要素の参照を作成**
   ```typescript
   const observerTarget = useRef<HTMLDivElement>(null);
   ```

2. **Intersection Observerをセットアップ**
   - `useEffect` 内で設定
   - 番兵要素が画面に入ったら `loadMore()` を実行
   - cleanup処理で observer を disconnect

#### 実装のポイント
```typescript
useEffect(() => {
  const observer = new IntersectionObserver(
    (entries) => {
      // entries[0].isIntersecting が true なら
      // かつ loading が false で hasMore が true なら
      // loadMore() を実行
    },
    {
      root: null,           // viewport基準
      rootMargin: '100px',  // 100px手前で発火（調整可能）
      threshold: 0.1        // 10%見えたら発火
    }
  );

  if (observerTarget.current) {
    observer.observe(observerTarget.current);
  }

  return () => observer.disconnect();
}, [loading, hasMore]); // 依存配列に注意
```

---

### 3. UIコンポーネントの作成

**ファイル**: `src/components/PokemonList.tsx`

#### 構造
```
<div className="pokemon-container">
  {pokemons.map((pokemon) => (
    <PokemonCard key={pokemon.name} pokemon={pokemon} />
  ))}
  
  {/* 番兵要素 */}
  <div ref={observerTarget} />
  
  {/* ローディング表示 */}
  {loading && <div>読み込み中...</div>}
  
  {/* 全て読み込み完了 */}
  {!hasMore && <div>全てのポケモンを表示しました</div>}
</div>
```

---

### 4. ポケモンカードコンポーネント（オプション）

**ファイル**: `src/components/PokemonCard.tsx`

#### 表示する情報
- ポケモン名
- ポケモン画像（詳細APIから取得が必要）
- ID（URLから抽出可能）

#### URLからIDを抽出する方法
```typescript
// pokemon.url = "https://pokeapi.co/api/v2/pokemon/1/"
const id = pokemon.url.split('/').filter(Boolean).pop();
```

---

### 5. メインページの実装

**ファイル**: `src/app/page.tsx`

#### 実装内容
1. `useInfiniteScroll` フックを使用
2. `<PokemonList>` コンポーネントをレンダリング
3. 初期ロード時のローディング表示

---

## 実装のコツ

### パフォーマンス最適化
- **画像の遅延読み込み**: `<img loading="lazy" />`
- **重複読み込み防止**: `loading` 状態で制御
- **メモ化**: `useMemo`, `useCallback` の活用

### エラーハンドリング
- API呼び出しを `try-catch` で囲む
- エラー時はユーザーに通知
- リトライボタンの追加（オプション）

### スタイリング
- グリッドレイアウト（`grid` or `flex`）
- レスポンシブデザイン
- スケルトンローディング（オプション）

---

## 実装チェックリスト

### フック（useInfiniteScroll）
- [ ] ポケモンデータの状態管理
- [ ] オフセットの管理
- [ ] ローディング状態の管理
- [ ] hasMore の判定
- [ ] loadMore 関数の実装
- [ ] 初期データの取得

### Intersection Observer
- [ ] 番兵要素の ref 作成
- [ ] Observer のセットアップ
- [ ] 適切な options 設定
- [ ] cleanup 処理

### UI
- [ ] ポケモン一覧の表示
- [ ] 番兵要素の配置
- [ ] ローディング表示
- [ ] 「全て読み込み完了」表示
- [ ] エラー表示

### その他
- [ ] 型定義の確認
- [ ] エラーハンドリング
- [ ] パフォーマンス確認

---

## よくある問題と解決策

### 1. 無限ループが発生する
**原因**: useEffect の依存配列が不適切  
**解決**: `loadMore` を `useCallback` でメモ化

### 2. 複数回同じデータが読み込まれる
**原因**: `loading` 状態のチェックが不十分  
**解決**: `loadMore` の最初で loading チェックを追加

### 3. 番兵要素が見えない
**原因**: 番兵要素に高さがない  
**解決**: 最低限の高さ（`min-height: 1px`）を設定

### 4. スクロールが重い
**原因**: 大量の要素のレンダリング  
**解決**: 仮想スクロール（react-window）の検討

---

## 参考リソース

- [Intersection Observer API - MDN](https://developer.mozilla.org/ja/docs/Web/API/Intersection_Observer_API)
- [PokeAPI Documentation](https://pokeapi.co/docs/v2)
- Next.js Data Fetching

---

## 実装例の構成

```
src/
├── app/
│   └── page.tsx                 # メインページ
├── components/
│   ├── PokemonList.tsx          # 無限スクロールコンテナ
│   └── PokemonCard.tsx          # 個別カード
├── hooks/
│   └── useInfiniteScroll.ts     # 無限スクロールロジック
├── lib/
│   └── pokemonApi.ts            # API関数（既存）
└── type/
    └── pokemon.ts               # 型定義（既存）
```

頑張ってください！🚀

