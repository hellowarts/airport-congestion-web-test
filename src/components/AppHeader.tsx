import type { Theme } from '../types'
import './AppHeader.css'

type AppHeaderProps = {
  theme: Theme
  onToggleTheme: () => void
}

function AppHeader({ theme, onToggleTheme }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__text">
        <h1>인천공항 혼잡도</h1>
        <p>시간대별 예상 승객 수 (출·입국장별)</p>
      </div>
      <button
        type="button"
        className="theme-toggle"
        onClick={onToggleTheme}
        aria-label={
          theme === 'light' ? '다크 모드로 전환' : '라이트 모드로 전환'
        }
      >
        {theme === 'light' ? '다크 모드' : '라이트 모드'}
      </button>
    </header>
  )
}

export default AppHeader
