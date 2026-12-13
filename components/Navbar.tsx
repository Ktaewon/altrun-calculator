"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";
import ThemeToggle from "@/components/ThemeToggle";

const links = [
    ["/", "비용 비교"],
    ["/guided", "단계별 계산"],
    ["/guide", "구매 가이드"],
];

export default function Navbar() {
    const pathname = usePathname();

    return (
        <header className="navbar">
            <div className="shell navbar-inner">
                <Link href="/" className="brand">
                    <Image src="/phone-cost-mark.svg" alt="" width={34} height={34} />
                    휴대폰 비용 계산기
                </Link>
                <nav aria-label="주요 메뉴">
                    {links.map(([href, label]) => (
                        <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined}>
                            {label}
                        </Link>
                    ))}
                </nav>
                <ThemeToggle />
            </div>
        </header>
    );
}
