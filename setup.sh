#!/bin/bash

set -e

# カラー出力用
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# ヘッダー表示
echo -e "${BLUE}================================${NC}"
echo -e "${BLUE}  Next.js Template Setup${NC}"
echo -e "${BLUE}================================${NC}"
echo ""

# エラーハンドリング
error_exit() {
  echo -e "${RED}✗ Error: $1${NC}" >&2
  exit 1
}

success() {
  echo -e "${GREEN}✓ $1${NC}"
}

warning() {
  echo -e "${YELLOW}⚠ $1${NC}"
}

info() {
  echo -e "${BLUE}ℹ $1${NC}"
}

# 前提条件チェック
check_prerequisites() {
  info "前提条件をチェック中..."
  echo ""

  # Node.js チェック
  if ! command -v node &> /dev/null; then
    error_exit "Node.js がインストールされていません。Node.js 20以上をインストールしてください。"
  fi

  NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
  if [ "$NODE_VERSION" -lt 20 ]; then
    error_exit "Node.js のバージョンが古すぎます（現在: v$NODE_VERSION）。Node.js 20以上が必要です。"
  fi
  success "Node.js $(node -v) が検出されました"

  # npm チェック
  if ! command -v npm &> /dev/null; then
    error_exit "npm がインストールされていません。"
  fi
  success "npm $(npm -v) が検出されました"

  # Docker チェック（オプション）
  if command -v docker &> /dev/null && command -v docker-compose &> /dev/null; then
    success "Docker & Docker Compose が検出されました"
    DOCKER_AVAILABLE=true
  else
    warning "Docker が検出されませんでした（Supabaseモードのみ利用可能）"
    DOCKER_AVAILABLE=false
  fi

  echo ""
}

# セットアップモード選択
select_setup_mode() {
  info "セットアップモードを選択してください："
  echo ""

  if [ "$DOCKER_AVAILABLE" = true ]; then
    echo "1) Docker環境（ローカルPostgreSQL）"
    echo "2) Supabase環境"
    echo ""
    read -p "選択してください [1/2]: " mode_choice

    case $mode_choice in
      1)
        SETUP_MODE="docker"
        success "Docker環境を選択しました"
        ;;
      2)
        SETUP_MODE="supabase"
        success "Supabase環境を選択しました"
        ;;
      *)
        error_exit "無効な選択です"
        ;;
    esac
  else
    SETUP_MODE="supabase"
    success "Supabase環境を選択しました（Dockerが利用できないため）"
  fi

  echo ""
}

# 環境変数ファイルチェック
check_env_file() {
  if [ ! -f .env ]; then
    warning ".env ファイルが見つかりません"
    echo ""
    info "手動で .env ファイルを作成してください："

    if [ "$SETUP_MODE" = "docker" ]; then
      echo ""
      echo "  DATABASE_URL=postgresql://postgres:postgres@localhost:5432/postgres"
      echo ""
    else
      echo ""
      echo "  NEXT_PUBLIC_SUPABASE_URL=https://[YOUR-PROJECT-ID].supabase.co"
      echo "  NEXT_PUBLIC_SUPABASE_ANON_KEY=[YOUR-ANON-KEY]"
      echo "  DATABASE_URL=postgresql://postgres.[PROJECT-ID]:[PASSWORD]@..."
      echo ""
    fi

    read -p "続行しますか？ [y/N]: " continue_choice
    if [[ ! $continue_choice =~ ^[Yy]$ ]]; then
      error_exit "セットアップを中断しました"
    fi
  else
    success ".env ファイルが見つかりました"
  fi
  echo ""
}

# 依存関係のインストール
install_dependencies() {
  info "依存関係をインストール中..."
  echo ""

  npm install || error_exit "npm install に失敗しました"

  success "依存関係のインストールが完了しました"
  echo ""
}

# Playwright ブラウザのインストール
install_playwright() {
  info "Playwright ブラウザをインストール中..."
  echo ""

  npx playwright install chromium || warning "Playwright のインストールに失敗しました（E2Eテストは実行できません）"

  success "Playwright ブラウザのインストールが完了しました"
  echo ""
}

# Docker環境のセットアップ
setup_docker() {
  info "Docker環境をセットアップ中..."
  echo ""

  # PostgreSQLコンテナを起動
  info "PostgreSQL コンテナを起動中..."
  docker-compose up -d db || error_exit "PostgreSQL コンテナの起動に失敗しました"

  # ヘルスチェック待機
  info "データベースの起動を待機中..."
  for i in {1..30}; do
    if docker-compose exec -T db pg_isready -U postgres &> /dev/null; then
      success "PostgreSQL が起動しました"
      break
    fi
    if [ $i -eq 30 ]; then
      error_exit "PostgreSQL の起動がタイムアウトしました"
    fi
    sleep 1
  done

  echo ""

  # データベースマイグレーション
  info "データベースマイグレーションを実行中..."
  npm run db:push || error_exit "データベースマイグレーションに失敗しました"

  success "データベースのセットアップが完了しました"
  echo ""
}

# Supabase環境のセットアップ
setup_supabase() {
  info "Supabase環境のセットアップ"
  echo ""

  warning "Supabase環境を使用する場合は、以下を手動で実行してください："
  echo ""
  echo "  1. Supabaseプロジェクトを作成"
  echo "  2. .env に認証情報を設定"
  echo "  3. npm run db:push でマイグレーションを実行"
  echo ""
}

# 完了メッセージ
show_completion_message() {
  echo ""
  echo -e "${GREEN}================================${NC}"
  echo -e "${GREEN}  セットアップが完了しました！${NC}"
  echo -e "${GREEN}================================${NC}"
  echo ""

  info "次のステップ："
  echo ""

  if [ "$SETUP_MODE" = "docker" ]; then
    echo "  開発サーバーを起動:"
    echo -e "    ${BLUE}docker-compose --profile dev up${NC}"
    echo ""
    echo "  または、ローカルで起動:"
    echo -e "    ${BLUE}npm run dev${NC}"
    echo ""
    echo "  アプリケーションにアクセス:"
    echo -e "    Docker: ${BLUE}http://localhost:3001${NC}"
    echo -e "    ローカル: ${BLUE}http://localhost:3000${NC}"
  else
    echo "  1. .env ファイルに Supabase 認証情報を設定"
    echo "  2. データベースマイグレーションを実行:"
    echo -e "       ${BLUE}npm run db:push${NC}"
    echo "  3. 開発サーバーを起動:"
    echo -e "       ${BLUE}npm run dev${NC}"
    echo "  4. ブラウザでアクセス:"
    echo -e "       ${BLUE}http://localhost:3000${NC}"
  fi

  echo ""
  info "便利なコマンド："
  echo ""
  echo -e "  ${BLUE}npm run lint${NC}          - ESLint を実行"
  echo -e "  ${BLUE}npm run type-check${NC}    - TypeScript 型チェック"
  echo -e "  ${BLUE}npm run test${NC}          - ユニットテストを実行"
  echo -e "  ${BLUE}npm run test:e2e${NC}      - E2Eテストを実行"
  echo -e "  ${BLUE}npm run db:studio${NC}     - Drizzle Studio を起動"
  echo -e "  ${BLUE}npm run storybook${NC}     - Storybook を起動"
  echo ""
}

# メイン処理
main() {
  check_prerequisites
  select_setup_mode
  check_env_file
  install_dependencies
  install_playwright

  if [ "$SETUP_MODE" = "docker" ]; then
    setup_docker
  else
    setup_supabase
  fi

  show_completion_message
}

# スクリプト実行
main
