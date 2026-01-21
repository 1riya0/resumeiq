export function Footer() {
  return (
    <footer className="border-t">
      <div className="container flex h-16 max-w-7xl items-center justify-center">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} ResumeIQ. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
