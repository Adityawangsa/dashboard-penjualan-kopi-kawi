interface ErrorBannerProps {
  errors: string[];
}

export function ErrorBanner({ errors }: ErrorBannerProps) {
  if (!errors.length) {
    return <div id="error" hidden />;
  }

  return <div id="error">{errors.map((msg) => `⚠️ ${msg}`).join('\n')}</div>;
}
