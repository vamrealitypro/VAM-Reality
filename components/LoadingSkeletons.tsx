import type { ReactNode } from "react";

type PublicVariant = "home" | "services" | "work" | "project" | "about" | "contact";
type AdminVariant =
  | "dashboard"
  | "projects"
  | "editor"
  | "services"
  | "media"
  | "inquiries"
  | "settings"
  | "login";

function Skeleton({ className = "" }: { className?: string }) {
  return <span className={`vam-skeleton ${className}`} />;
}

function Status({ children }: { children: ReactNode }) {
  return <span className="sr-only" role="status" aria-live="polite">{children}</span>;
}

function PublicHeader() {
  return (
    <header className="loading-site-header">
      <img src="/assets/vam-logo-black.svg" alt="" className="loading-site-logo" />
      <nav className="loading-site-nav">
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-3 w-12" />
        <Skeleton className="h-3 w-14" />
      </nav>
      <Skeleton className="loading-menu-button h-10 w-10 rounded-full" />
    </header>
  );
}

function PublicHero({ height = "h-[263px]" }: { height?: string }) {
  return (
    <section className={`loading-public-hero ${height}`}>
      <div className="loading-public-hero-copy">
        <Skeleton className="mb-3 h-3 w-24" />
        <Skeleton className="h-10 w-[min(100%,360px)] md:h-12" />
        <Skeleton className="mt-4 h-3 w-[min(100%,420px)]" />
        <Skeleton className="mt-2 h-3 w-[min(88%,370px)]" />
        <Skeleton className="mt-auto h-1 w-[72px] rounded-full" />
      </div>
      <Skeleton className="loading-public-hero-media" />
    </section>
  );
}

function PublicProjectGrid({ count = 4 }: { count?: number }) {
  return (
    <div className="loading-project-grid">
      {Array.from({ length: count }, (_, index) => (
        <div className="loading-project-card" key={index}>
          <Skeleton className="loading-project-image" />
          <div className="loading-project-content">
            <Skeleton className="loading-project-category" />
            <div className="loading-project-title-row">
              <Skeleton className="h-5 w-2/3" />
              <Skeleton className="h-9 w-9 rounded-full" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function PublicServiceGrid() {
  return (
    <div className="loading-service-grid">
      {Array.from({ length: 4 }, (_, index) => (
        <article className="loading-service-card" key={index}>
          <Skeleton className="loading-service-image" />
          <div className="loading-service-content">
            <div className="loading-service-title-row">
              <Skeleton className="h-10 w-10 shrink-0 rounded-[10px]" />
              <Skeleton className="h-6 w-3/4" />
            </div>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <div className="loading-service-divider" />
            <Skeleton className="loading-service-label" />
            <div className="grid gap-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-3/4" />
            </div>
            <div className="loading-service-divider" />
            <Skeleton className="h-5 w-2/3" />
          </div>
        </article>
      ))}
    </div>
  );
}

function HomeSkeleton() {
  return (
    <>
      <section className="loading-home-hero">
        <div className="grid content-center gap-4 p-6 md:p-8">
          <Skeleton className="h-3 w-44" />
          <Skeleton className="h-12 w-[min(100%,410px)] md:h-16" />
          <Skeleton className="h-3 w-[min(100%,450px)]" />
          <Skeleton className="h-3 w-[min(84%,390px)]" />
          <Skeleton className="mt-2 h-11 w-52 rounded-xl" />
        </div>
        <Skeleton className="loading-home-hero-media" />
      </section>
      <section className="container home-service-grid loading-home-services">
        {Array.from({ length: 4 }, (_, index) => (
          <article className="loading-home-service" key={index}>
            <div className="loading-home-service-top">
              <Skeleton className="h-full w-full rounded-xl" />
              <Skeleton className="h-5 w-5 rounded-full" />
            </div>
            <div className="loading-home-service-copy">
              <Skeleton className="loading-home-service-title h-[26px] w-3/4" />
              <div className="loading-home-service-description">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
              </div>
            </div>
          </article>
        ))}
      </section>
      <section className="loading-public-section">
        <div className="loading-section-heading"><Skeleton className="h-8 w-56" /><Skeleton className="h-4 w-32" /></div>
        <PublicProjectGrid />
      </section>
    </>
  );
}

function WorkSkeleton() {
  return (
    <>
      <PublicHero />
      <div className="loading-filter-row">
        {Array.from({ length: 4 }, (_, index) => <Skeleton className="h-11 w-28 shrink-0 rounded-full" key={index} />)}
      </div>
      <div className="loading-public-section"><PublicProjectGrid count={6} /></div>
    </>
  );
}

function ProjectSkeleton() {
  return (
    <section className="loading-project-detail">
      <Skeleton className="h-11 w-32" />
      <Skeleton className="mb-6 mt-2 h-12 w-[min(100%,680px)] md:h-14" />
      <div className="grid items-start gap-5 lg:items-stretch lg:grid-cols-[minmax(0,2fr)_minmax(300px,1fr)]">
        <Skeleton className="min-h-[230px] w-full min-w-0 rounded-[15px] [aspect-ratio:16/10] lg:min-h-0 lg:[aspect-ratio:2.8/1]" />
        <div className="grid content-start gap-4 rounded-[15px] border border-border bg-white p-6 md:p-8 lg:flex lg:flex-col">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <Skeleton className="h-3 w-4/6" />
          <div className="mt-3 grid gap-4 border-t border-border pt-5 lg:mt-auto">
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-4/5" />
          </div>
        </div>
      </div>
      <section className="mt-5 rounded-[15px] border border-border bg-white p-4 sm:p-6 md:p-7 lg:p-5">
        <Skeleton className="mb-5 h-7 w-48" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton className="w-full rounded-[10px] [aspect-ratio:16/10] lg:h-[215px] lg:aspect-auto" key={index} />
          ))}
        </div>
      </section>
    </section>
  );
}

function AboutSkeleton() {
  return (
    <>
      <PublicHero />
      <section className="loading-about-story">
        <div className="grid content-center gap-4">
          <Skeleton className="h-3 w-24" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-3 w-full" />
          <Skeleton className="h-3 w-5/6" />
          <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => <Skeleton className="h-12 w-full" key={index} />)}
          </div>
        </div>
        <Skeleton className="h-[240px] w-full rounded-2xl md:h-full" />
      </section>
      <div className="loading-public-section"><PublicServiceGrid /></div>
    </>
  );
}

function ContactSkeleton() {
  return (
    <>
      <PublicHero height="h-[300px]" />
      <section className="loading-contact-layout">
        <div className="grid gap-5 rounded-2xl border border-border bg-white p-6 md:p-8">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-3 w-3/4" />
          <div className="grid gap-4 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => <Skeleton className="h-12 w-full rounded-lg" key={index} />)}
            <Skeleton className="h-28 w-full rounded-lg sm:col-span-2" />
          </div>
          <Skeleton className="h-12 w-48 rounded-xl" />
        </div>
        <div className="grid content-start gap-4">
          <Skeleton className="h-48 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </div>
      </section>
    </>
  );
}

export function PublicPageSkeleton({ variant }: { variant: PublicVariant }) {
  const labels: Record<PublicVariant, string> = {
    home: "the VAM homepage",
    services: "services",
    work: "projects",
    project: "project details",
    about: "about VAM",
    contact: "contact information"
  };
  const content = {
    home: <HomeSkeleton />,
    services: <><PublicHero /><section className="loading-public-section"><div className="loading-section-heading"><Skeleton className="h-8 w-48" /><Skeleton className="h-3 w-72" /></div><PublicServiceGrid /></section></>,
    work: <WorkSkeleton />,
    project: <ProjectSkeleton />,
    about: <AboutSkeleton />,
    contact: <ContactSkeleton />
  }[variant];

  return (
    <div className="loading-screen" aria-busy="true">
      <Status>Loading {labels[variant]}.</Status>
      <div className="loading-visual" aria-hidden="true">
        <div className="loading-public-wrap">
          <PublicHeader />
          <main className="loading-public-main">{content}</main>
          <footer className="loading-public-footer">
            <img src="/assets/vam-logo-black.svg" alt="" />
            <Skeleton className="h-3 w-36" />
          </footer>
        </div>
      </div>
    </div>
  );
}

function AdminHeading() {
  return (
    <div className="admin-loading-heading">
      <div className="grid gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-8 w-52" />
        <Skeleton className="h-3 w-72 max-w-full" />
      </div>
      <Skeleton className="h-11 w-40 rounded-xl" />
    </div>
  );
}

function AdminDashboardSkeleton() {
  return (
    <div className="admin-dashboard">
      <AdminHeading />
      <div className="admin-metrics">
        {Array.from({ length: 4 }, (_, index) => (
          <article className="admin-metric" key={index}>
            <Skeleton className="h-[50px] w-[50px] rounded-xl" />
            <div className="grid gap-2">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-7 w-16" />
            </div>
          </article>
        ))}
      </div>
      <div className="admin-analytics">
        <section className="admin-panel admin-chart-panel">
          <div className="grid gap-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-48" />
          </div>
          <Skeleton className="mt-5 h-[190px] w-full rounded-lg" />
        </section>
        <section className="admin-panel admin-donut-panel">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-5 h-[122px] w-[122px] rounded-full" />
          <Skeleton className="mt-4 h-3 w-4/5" />
        </section>
      </div>
      <AdminTableSkeleton />
    </div>
  );
}

function AdminTableSkeleton() {
  return (
    <section className="admin-panel admin-table-panel">
      <div className="admin-table-heading">
        <div className="grid gap-2"><Skeleton className="h-4 w-40" /><Skeleton className="h-3 w-56" /></div>
        <Skeleton className="h-3 w-32" />
      </div>
      <div className="admin-table-scroll">
        <table className="admin-project-table" aria-hidden="true">
          <thead><tr>{Array.from({ length: 6 }, (_, index) => <th key={index}><Skeleton className="h-3 w-16" /></th>)}</tr></thead>
          <tbody>{Array.from({ length: 4 }, (_, row) => <tr key={row}>{Array.from({ length: 6 }, (_, col) => <td key={col}><Skeleton className={col === 0 ? "h-7 w-32" : "h-3 w-14"} /></td>)}</tr>)}</tbody>
        </table>
      </div>
    </section>
  );
}

function AdminProjectsSkeleton() {
  return (
    <div className="admin-projects-page">
      <div className="admin-projects-heading"><div className="grid gap-2"><Skeleton className="h-3 w-16" /><Skeleton className="h-8 w-40" /></div><Skeleton className="h-11 w-40 rounded-xl" /></div>
      <div className="admin-projects-panel mt-6">
        <div className="admin-projects-table-wrap">
          <table className="admin-projects-table" aria-hidden="true">
            <thead><tr>{Array.from({ length: 5 }, (_, index) => <th key={index}><Skeleton className="h-3 w-16" /></th>)}</tr></thead>
            <tbody>{Array.from({ length: 5 }, (_, row) => <tr key={row}>{Array.from({ length: 5 }, (_, col) => <td key={col}><Skeleton className={col === 0 ? "h-8 w-40" : "h-3 w-16"} /></td>)}</tr>)}</tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function AdminEditorSkeleton() {
  return (
    <div className="admin-project-editor">
      <div className="admin-project-editor-header"><div className="grid gap-2"><Skeleton className="h-3 w-20" /><Skeleton className="h-8 w-48" /><Skeleton className="h-3 w-64" /></div><Skeleton className="h-10 w-48 rounded-lg" /></div>
      <div className="admin-project-editor-grid mt-6">
        <section className="admin-project-editor-card grid gap-5">
          <Skeleton className="h-5 w-40" />
          {Array.from({ length: 6 }, (_, index) => <Skeleton className={index === 4 ? "h-28 w-full rounded-lg" : "h-11 w-full rounded-lg"} key={index} />)}
        </section>
        <div className="grid content-start gap-4">
          <section className="admin-project-editor-card grid gap-4"><Skeleton className="h-5 w-32" /><Skeleton className="h-40 w-full rounded-lg" /><Skeleton className="h-24 w-full rounded-lg" /></section>
          <section className="admin-project-editor-card grid gap-4"><Skeleton className="h-5 w-32" /><Skeleton className="h-24 w-full rounded-lg" /></section>
        </div>
      </div>
    </div>
  );
}

function AdminCardsSkeleton({ variant }: { variant: "services" | "media" }) {
  const isMedia = variant === "media";
  return (
    <div className="admin-services-page">
      <div className="admin-services-heading"><div className="grid gap-2"><Skeleton className="h-3 w-16" /><Skeleton className="h-8 w-44" /><Skeleton className="h-3 w-72 max-w-full" /></div><Skeleton className="h-11 w-40 rounded-xl" /></div>
      {isMedia && <Skeleton className="mt-7 h-11 w-full rounded-lg" />}
      <div className="admin-services-grid mt-6">
        {Array.from({ length: 4 }, (_, index) => (
          <article className="admin-service-card" key={index}>
            <Skeleton className={isMedia ? "h-40 w-full" : "admin-service-image"} />
            <div className="grid gap-3 p-4"><Skeleton className="h-5 w-3/4" /><Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-5/6" /><Skeleton className="mt-2 h-9 w-full rounded-lg" /></div>
          </article>
        ))}
      </div>
    </div>
  );
}

function AdminInquiriesSkeleton() {
  return (
    <div className="grid gap-6">
      <Skeleton className="h-9 w-40" />
      {Array.from({ length: 3 }, (_, index) => (
        <article className="grid gap-5 rounded-[14px] border border-border bg-white p-6" key={index}>
          <div className="flex flex-wrap justify-between gap-4"><div className="grid gap-2"><Skeleton className="h-4 w-36" /><Skeleton className="h-3 w-52" /></div><Skeleton className="h-10 w-36 rounded-lg" /></div>
          <Skeleton className="h-3 w-full" /><Skeleton className="h-3 w-4/5" />
        </article>
      ))}
    </div>
  );
}

function AdminSettingsSkeleton() {
  return (
    <div className="admin-settings-page">
      <div className="admin-settings-header"><div className="grid gap-2"><Skeleton className="h-3 w-16" /><Skeleton className="h-8 w-56" /><Skeleton className="h-3 w-80 max-w-full" /></div><Skeleton className="h-11 w-36 rounded-lg" /></div>
      {Array.from({ length: 3 }, (_, index) => (
        <section className="admin-settings-card" key={index}>
          <Skeleton className="mb-5 h-5 w-48" />
          <div className="admin-settings-grid">
            {Array.from({ length: 4 }, (_, field) => <Skeleton className="h-11 w-full rounded-lg" key={field} />)}
          </div>
        </section>
      ))}
    </div>
  );
}

function AdminLoginSkeleton() {
  return (
    <main className="grid min-h-screen place-items-center bg-navy px-4">
      <section className="grid w-full max-w-md gap-5 rounded-[18px] bg-white p-8">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-9 w-64" />
        <Skeleton className="h-11 w-full rounded-lg" />
        <Skeleton className="h-11 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-xl" />
      </section>
    </main>
  );
}

function AdminShellSkeleton({ children }: { children: ReactNode }) {
  return (
    <div className="admin-loading-shell">
      <aside className="admin-loading-sidebar" aria-hidden="true">
        <img src="/assets/vam-logo-white.svg" alt="" />
        {Array.from({ length: 6 }, (_, index) => <Skeleton className="h-11 w-full rounded-lg" key={index} />)}
        <Skeleton className="mt-auto h-10 w-full rounded-lg" />
      </aside>
      <main className="admin-loading-workspace">
        <div className="admin-loading-topbar"><Skeleton className="h-7 w-24" /><Skeleton className="ml-auto h-7 w-7 rounded-full" /></div>
        {children}
      </main>
    </div>
  );
}

function AdminLoadingBrand() {
  return (
    <div className="admin-loading-brand" aria-hidden="true">
      <img src="/assets/vam-logo-black.svg" alt="" />
      <span className="admin-loading-progress"><span /></span>
    </div>
  );
}

export function AdminPageSkeleton({ variant, shell = false }: { variant: AdminVariant; shell?: boolean }) {
  const labels: Record<AdminVariant, string> = {
    dashboard: "the admin dashboard",
    projects: "admin projects",
    editor: "the project editor",
    services: "admin services",
    media: "the media library",
    inquiries: "inquiries",
    settings: "website settings",
    login: "the admin sign-in form"
  };
  const content = {
    dashboard: <AdminDashboardSkeleton />,
    projects: <AdminProjectsSkeleton />,
    editor: <AdminEditorSkeleton />,
    services: <AdminCardsSkeleton variant="services" />,
    media: <AdminCardsSkeleton variant="media" />,
    inquiries: <AdminInquiriesSkeleton />,
    settings: <AdminSettingsSkeleton />,
    login: <AdminLoginSkeleton />
  }[variant];
  const pageContent = <><AdminLoadingBrand />{content}</>;
  const page = shell ? <AdminShellSkeleton>{pageContent}</AdminShellSkeleton> : pageContent;

  return (
    <div className="admin-loading-root" aria-busy="true">
      <Status>Loading {labels[variant]}.</Status>
      <div aria-hidden="true">{page}</div>
    </div>
  );
}
