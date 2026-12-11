export function handleSpaLinkClick(event, path, onNavigate) {
  if (!onNavigate || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
    return;
  }
  event.preventDefault();
  onNavigate(path);
}
