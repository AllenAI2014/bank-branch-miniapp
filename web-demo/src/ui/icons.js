/**
 * 统一 1.7px 线宽精绘金融风 SVG 图标库（零廉价 Emoji）
 */

const PATHS = {
  bank: '<path d="M3 10L12 4L21 10M5 10V18M10 10V18M14 10V18M19 10V18M3 20H21"/>',
  home: '<path d="M3 10.5L12 3.5L21 10.5V19.5A1.5 1.5 0 0 1 19.5 21H14.5V14.5H9.5V21H4.5A1.5 1.5 0 0 1 3 19.5Z"/>',
  orders: '<rect x="5" y="3.5" width="14" height="17" rx="2.5"/><path d="M9 8.5H15M9 12.5H15M9 16.5H12.5"/>',
  approval: '<path d="M9 11.5L11.2 13.8L15.5 9.2"/><rect x="4" y="4" width="16" height="16" rx="3"/>',
  user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 19.5C5.8 16 8.5 14.2 12 14.2C15.5 14.2 18.2 16 19 19.5"/>',
  mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5A6.5 6.5 0 0 0 18.5 11.5M12 18V21M9 21H15"/>',
  sparkle: '<path d="M12 3L14.1 8.9L20 11L14.1 13.1L12 19L9.9 13.1L4 11L9.9 8.9Z"/><path d="M19 4V7M17.5 5.5H20.5"/>',
  send: '<path d="M12 19V5M6 11L12 5L18 11"/>',
  back: '<path d="M15 5L8 12L15 19"/>',
  close: '<path d="M6 6L18 18M18 6L6 18"/>',
  chevronRight: '<path d="M9 6L15 12L9 18"/>',
  search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16L20.5 20.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12L15 13.8"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M8 3V6.5M16 3V6.5M3.5 9.5H20.5"/>',
  chart: '<path d="M4 19.5H20M7 16V11M12 16V7M17 16V13"/>',
  refresh: '<path d="M4.5 12A7.5 7.5 0 0 1 17.3 6.7L20 9M19.5 12A7.5 7.5 0 0 1 6.7 17.3L4 15"/><path d="M16.5 9H20V5.5M7.5 15H4V18.5"/>',
  switchUser: '<path d="M16 7H5M9 3L5 7L9 11M8 17H19M15 13L19 17L15 21"/>',
  logout: '<path d="M14 5H6A2 2 0 0 0 4 7V17A2 2 0 0 0 6 19H14M10 12H20M16.5 8.5L20 12L16.5 15.5"/>',
  check: '<path d="M5 12.5L9.5 17L19 7.5"/>',
  plus: '<path d="M12 5V19M5 12H19"/>',
  copy: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5V4.5A1.5 1.5 0 0 1 4.5 3H13.5A1.5 1.5 0 0 1 15 4.5V5"/>',
  save: '<path d="M5 4.5H16L19.5 8V19A1.5 1.5 0 0 1 18 20.5H6A1.5 1.5 0 0 1 4.5 19V6A1.5 1.5 0 0 1 5 4.5Z"/><path d="M8 4.5V9.5H15V4.5M8 20.5V14H16V20.5"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.66 0-1.25.4-1.51 1Z"/>',
  moreDots: '<circle cx="6.5" cy="12" r="1.4" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.8" fill="currentColor" stroke="none"/><circle cx="17.5" cy="12" r="1.4" fill="currentColor" stroke="none"/>',
  wxTarget: '<circle cx="12" cy="12" r="7" stroke-width="1.6"/><circle cx="12" cy="12" r="2.5" fill="currentColor" stroke="none"/>',
  expand: '<path d="M4 9V4H9M20 9V4H15M4 15V20H9M20 15V20H15"/>',
  wechat: '<path d="M9.5 15.5C5.9 15.5 3 13 3 9.9C3 6.8 5.9 4.3 9.5 4.3C13.1 4.3 16 6.8 16 9.9C16 10.6 15.8 11.2 15.5 11.8"/><path d="M5.5 14.3L4.5 17L7.4 15.4"/><circle cx="7.4" cy="9" r="0.9" fill="currentColor" stroke="none"/><circle cx="11.6" cy="9" r="0.9" fill="currentColor" stroke="none"/><path d="M15.2 19.7C18.4 19.7 21 17.6 21 15C21 12.4 18.4 10.3 15.2 10.3C12 10.3 9.4 12.4 9.4 15C9.4 17.6 12 19.7 15.2 19.7Z"/><path d="M18.6 18.7L19.6 21L17.1 19.5"/>',
  alertCircle: '<circle cx="12" cy="12" r="9"/><path d="M12 8V12.5M12 16H12.01"/>',
  // 7大工单专属图标
  briefcase: '<rect x="3.5" y="7" width="17" height="12.5" rx="2.5"/><path d="M8.5 7V5.5A1.5 1.5 0 0 1 10 4H14A1.5 1.5 0 0 1 15.5 5.5V7M3.5 12H20.5"/>',
  package: '<path d="M12 3L20 7.5V16.5L12 21L4 16.5V7.5Z"/><path d="M4 7.5L12 12L20 7.5M12 12V21"/>',
  handshake: '<path d="M8.5 12.5L11.5 15.5A2 2 0 0 0 14.3 15.5L19.5 10.3L16 6.8L12.5 10.3"/><path d="M4.5 10.5L8 7L12 9.5M4.5 10.5L8.5 14.5M13.5 14.5L15.5 16.5M15.5 12.5L17.5 14.5"/>',
  wrench: '<path d="M14.7 6.3A4.5 4.5 0 0 0 8.5 12.5L4 17L7 20L11.5 15.5A4.5 4.5 0 0 0 17.7 9.3L15.2 11.8L12.2 8.8Z"/>',
  stamp: '<path d="M5 19.5H19M6.5 16.5H17.5V14.5A2 2 0 0 0 15.5 12.5H8.5A2 2 0 0 0 6.5 14.5Z"/><path d="M10 12.5V9.5A2.5 2.5 0 1 1 14 9.5V12.5"/>',
  messageAlert: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4H17.5A2.5 2.5 0 0 1 20 6.5V14.5A2.5 2.5 0 0 1 17.5 17H9L4.5 20V17A2.5 2.5 0 0 1 4 14.5Z"/><path d="M12 7.5V11M12 13.8H12.01"/>',
  shieldAlert: '<path d="M12 3L19.5 6.2V11.8C19.5 16.2 16.4 19.6 12 21C7.6 19.6 4.5 16.2 4.5 11.8V6.2Z"/><path d="M12 8.5V12.5M12 15.8H12.01"/>'
};

export function icon(name, size = 18, extraClass = '') {
  const d = PATHS[name] || PATHS.orders;
  return `<svg class="icon-svg ${extraClass}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
}
