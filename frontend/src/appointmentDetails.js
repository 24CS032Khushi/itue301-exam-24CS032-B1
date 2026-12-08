export const timeSlots = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']

export const statusLabels = {
  booked: 'Booked',
  'checked-in': 'Checked in',
  'in-consultation': 'In consultation',
  completed: 'Completed',
  cancelled: 'Cancelled',
}

export const visitLabels = { 'in-person': 'In-person', video: 'Video' }

export const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'slate',
}

export function formatDate(date) {
  return date.slice(0, 10).split('-').reverse().join('/')
}

export function formatFee(fee) {
  return '₹' + fee.toLocaleString('en-IN')
}
