interface LayoutProps {
  title?: string
  children?: any
}

export const Layout = (props: LayoutProps) => {
  return (
    <html lang="en" class="light">
      <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{props.title || 'untitled page'}</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;700&family=Inter:wght@400;600;800&display=swap" rel="stylesheet" />

        <style>{`
          body { font-family: 'Inter', sans-serif; }
          code, pre { font-family: 'JetBrains Mono', monospace; }
        `}</style>
      </head>

      <body class="bg-gradient-to-t from-sky-500 to-indigo-500 text-zinc-700 min-h-screen flex flex-col">
        <main class="flex-1 container mx-auto px-4 py-8">
          {props.children}
        </main>

      </body>
    </html>
  );
};

export default Layout;