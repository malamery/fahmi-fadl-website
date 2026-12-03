/* Admin branding: logo on the login screen, icon in the navigation. */

export function Logo() {
  return (
    <div className="ff-admin-logo">
      <img src="/brand/logo-primary.webp" alt="مركز فهمي فضل للتجارة العامة" className="ff-only-light" width={220} height={96} />
      <img src="/brand/logo-reversed.webp" alt="" aria-hidden="true" className="ff-only-dark" width={220} height={96} />
    </div>
  )
}

export function Icon() {
  return <img src="/favicon.png" alt="Fahmi Fadl" width={28} height={28} className="ff-admin-icon" />
}
