'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export type NavItem = { href: string; label: string; exact?: boolean }

/** Menu chính; đánh dấu mục hiện tại bằng aria-current. */
export function NavLinks({ items, label }: { items: NavItem[]; label: string }) {
  const pathname = (usePathname() ?? '').replace(/^\/vi\//, '/en/')
  return (
    <nav aria-label={label} className="site-nav">
      <ul>
        {items.map((item) => {
          const active = item.exact ? pathname === item.href : pathname.startsWith(item.href)
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={active ? 'page' : undefined}>
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
