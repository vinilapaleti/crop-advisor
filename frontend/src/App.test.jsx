/**
 * AgriSaarthi AI — Vitest Unit & Integration Tests
 * Run: npm test  (or: npx vitest run)
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import App from './App'

// ─── Mock browser APIs not available in jsdom ────────────────────────────────
beforeEach(() => {
  // Mock geolocation
  Object.defineProperty(global.navigator, 'geolocation', {
    value: { getCurrentPosition: vi.fn() },
    configurable: true,
  })
  // Mock getUserMedia
  Object.defineProperty(global.navigator, 'mediaDevices', {
    value: { getUserMedia: vi.fn().mockResolvedValue({ getTracks: () => [] }) },
    configurable: true,
  })
  // Mock localStorage
  Object.defineProperty(global, 'localStorage', {
    value: {
      getItem: vi.fn(() => null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    },
    configurable: true,
  })
  // Mock URL.createObjectURL
  global.URL.createObjectURL = vi.fn(() => 'blob:mock-url')
  global.URL.revokeObjectURL = vi.fn()
  // Mock fetch (for /api/diagnose)
  global.fetch = vi.fn()
})

// ─── Test 1: App renders home page with key UI elements ──────────────────────
describe('AgriSaarthi AI — Home Page', () => {
  it('renders the brand name and main CTA button', () => {
    render(<App />)
    // Brand name visible
    expect(screen.getByText('AgriSaarthi AI')).toBeInTheDocument()
    // Hero CTA present
    expect(screen.getByText(/Diagnose My Crop/i)).toBeInTheDocument()
    // Trust badge contains "AI-powered" — use getAllByText since it may appear in multiple nodes
    const aiPoweredEls = screen.getAllByText(/AI-powered/i)
    expect(aiPoweredEls.length).toBeGreaterThan(0)
  })
})

// ─── Test 2: Diagnose view renders correctly ─────────────────────────────────
describe('AgriSaarthi AI — Diagnose View', () => {
  it('renders upload and camera buttons when Diagnose tab is clicked', () => {
    render(<App />)
    // The nav bar has "Diagnose" text — use getAllByRole and find the nav one
    const diagnoseBtns = screen.getAllByRole('button', { name: /^Diagnose$/i })
    fireEvent.click(diagnoseBtns[0])

    // Camera and upload buttons should appear
    expect(screen.getByText(/Open Live Camera/i)).toBeInTheDocument()
    expect(screen.getByText(/Upload.*Browse/i)).toBeInTheDocument()

    // Location button should appear
    expect(screen.getByText(/Use My Location/i)).toBeInTheDocument()

    // Latitude and longitude inputs should be present
    expect(screen.getByLabelText(/Latitude/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Longitude/i)).toBeInTheDocument()
  })

  it('shows error when trying to submit without a photo', async () => {
    render(<App />)
    // Navigate to Diagnose using the nav link button (exact match)
    const diagnoseBtns = screen.getAllByRole('button', { name: /^Diagnose$/i })
    fireEvent.click(diagnoseBtns[0])

    // Type fake coordinates
    fireEvent.change(screen.getByLabelText(/Latitude/i), { target: { value: '17.3850' } })
    fireEvent.change(screen.getByLabelText(/Longitude/i), { target: { value: '78.4867' } })

    // Submit without photo — use the specific submit button text
    const submitBtn = screen.getByRole('button', { name: /Analyze Crop/i })
    fireEvent.click(submitBtn)

    // Error should appear
    expect(await screen.findByText(/Photo required/i)).toBeInTheDocument()
  })
})

// ─── Test 3: Advisory view shows empty state without diagnosis data ───────────
describe('AgriSaarthi AI — Advisory View', () => {
  it('renders empty advisory state when no diagnosis has been run', () => {
    render(<App />)
    // The nav "Advisory" button (not part of a multi-match)
    const advisoryBtns = screen.getAllByRole('button', { name: /^Advisory$/i })
    fireEvent.click(advisoryBtns[0])

    // Should show the empty state prompt
    expect(screen.getByText(/No Active Crop Advisory Report/i)).toBeInTheDocument()
    expect(screen.getByText(/Diagnose Crop Now/i)).toBeInTheDocument()
  })
})

// ─── Test 4: Language toggle switches to Telugu ───────────────────────────────
describe('AgriSaarthi AI — Language Toggle', () => {
  it('switches UI language to Telugu when toggle is clicked', () => {
    render(<App />)
    // Initial state: English
    expect(screen.getByText('AgriSaarthi AI')).toBeInTheDocument()

    // Click language toggle
    const langBtn = screen.getByRole('button', { name: /Toggle language/i })
    fireEvent.click(langBtn)

    // Telugu brand name should appear
    expect(screen.getByText('అగ్రిసారథి AI')).toBeInTheDocument()
  })
})
