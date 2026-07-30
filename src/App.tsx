import AppHeader from './components/AppHeader'
import CongestionChart from './components/CongestionChart'
import DepartureForm from './components/DepartureForm'
import SlotCongestionCard from './components/SlotCongestionCard'
import StatusMessages from './components/StatusMessages'
import { usePassengerCongestion } from './hooks/usePassengerCongestion'
import { useTheme } from './hooks/useTheme'
import './App.css'

function App() {
  const { theme, toggleTheme } = useTheme()
  const {
    items,
    selectedSlot,
    isCurrentView,
    departureInput,
    loading,
    error,
    slotMessage,
    handleDepartureInputChange,
    handleViewSlot,
    handleBackToNow,
  } = usePassengerCongestion()

  return (
    <main className="app">
      <AppHeader theme={theme} onToggleTheme={toggleTheme} />

      <DepartureForm
        value={departureInput}
        onChange={handleDepartureInputChange}
        onViewSlot={handleViewSlot}
        onBackToNow={handleBackToNow}
      />

      <StatusMessages
        loading={loading}
        error={error}
        slotMessage={slotMessage}
        hasItems={items.length > 0}
      />

      {!loading && selectedSlot && (
        <SlotCongestionCard item={selectedSlot} isCurrent={isCurrentView} />
      )}

      {!loading && !error && items.length > 0 && (
        <CongestionChart items={items} theme={theme} />
      )}
    </main>
  )
}

export default App
