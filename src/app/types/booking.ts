// types/booking.ts
// TypeScript type definitions for the OTA Dashboard
// These types ensure type safety throughout the entire application

// The OTA (Online Travel Agency) channels we track
export type OtaChannel =
  | 'Booking.com'
  | 'Expedia'
  | 'Agoda'
  | 'Airbnb'
  | 'Hotels.com'
  | 'Trip.com'
  | 'Traveloka'

// Possible states a booking can be in
export type BookingStatus =
  | 'confirmed'
  | 'pending'
  | 'cancelled'
  | 'checked-in'
  | 'checked-out'

// Possible payment states
export type PaymentStatus = 'paid' | 'pending' | 'refunded' | 'failed'

// Room types available at the property
export type RoomType =
  | 'Standard'
  | 'Superior'
  | 'Deluxe'
  | 'Suite'
  | 'Family Room'
  | 'Pool Villa'

// A single booking record — the core data structure of the app
export interface Booking {
  bookingId: string       // Unique identifier, e.g. "BK2024001"
  customerName: string    // Full name of the guest
  otaChannel: OtaChannel  // Which OTA the booking came from
  bookingDate: string     // Date the reservation was made (YYYY-MM-DD)
  checkInDate: string     // Guest arrival date (YYYY-MM-DD)
  checkOutDate: string    // Guest departure date (YYYY-MM-DD)
  roomType: RoomType      // Type of room booked
  guestCount: number      // Number of guests
  bookingStatus: BookingStatus
  paymentStatus: PaymentStatus
  bookingAmount: number   // Total booking value in Thai Baht (THB)
  country: string         // Guest's country of origin
}

// Statistics aggregated per OTA channel (used on OTA Performance page)
export interface OtaStats {
  channel: OtaChannel
  totalBookings: number
  confirmedBookings: number
  cancelledBookings: number
  totalRevenue: number          // Sum of confirmed booking amounts
  conversionRate: number        // confirmed / total × 100
  averageBookingValue: number   // totalRevenue / confirmedBookings
}

// Top-level dashboard summary numbers (used on Dashboard page)
export interface DashboardStats {
  totalBookings: number
  confirmedBookings: number
  pendingBookings: number
  cancelledBookings: number
  totalRevenue: number
  // % change vs the previous equivalent period (null = no comparison data)
  bookingTrend:   number | null
  revenueTrend:   number | null
  confirmedTrend: number | null
  cancelledTrend: number | null
}

// Shape for revenue trend chart data
export interface ChartData {
  labels: string[]
  data: number[]
}

// Shape for OTA comparison bar chart
export interface OtaChartData {
  labels: string[]
  confirmed: number[]
  pending: number[]
  cancelled: number[]
}
