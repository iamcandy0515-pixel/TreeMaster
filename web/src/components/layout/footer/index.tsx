
import Link from "next/link";

export default function Footer() {
    return (
        <footer className="border-t border-zinc-200 dark:border-zinc-800 mt-auto">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="grid grid-cols-2 lg:grid-cols-3 gap-8 mb-8 text-center sm:text-left">
                    {/* Product */}
                    <div>
                        <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-4 text-xs font-black uppercase tracking-widest">Product</h3>
                        <ul className="space-y-3 text-xs">
                            <li>
                                <Link href="/docs" className="text-zinc-600 dark:text-zinc-400 hover:text-[#ccff00] transition-colors">
                                    Docs
                                </Link>
                            </li>
                            <li>
                                <Link href="/docs/agents" className="text-zinc-600 dark:text-zinc-400 hover:text-[#ccff00] transition-colors">
                                    Agents & Skills
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Community */}
                    <div>
                        <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-4 text-xs font-black uppercase tracking-widest">Connect</h3>
                        <ul className="space-y-3 text-xs">
                            <li>
                                <a href="https://github.com/vudovn/antigravity-kit" target="_blank" rel="noopener noreferrer" className="text-zinc-600 dark:text-zinc-400 hover:text-[#ccff00] transition-colors">
                                    GitHub
                                </a>
                            </li>
                            <li>
                                <a href="https://github.com/vudovn/antigravity-kit/issues" target="_blank" rel="noopener noreferrer" className="text-zinc-600 dark:text-zinc-400 hover:text-[#ccff00] transition-colors">
                                    Issues
                                </a>
                            </li>
                        </ul>
                    </div>

                    {/* Legal */}
                    <div>
                        <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-4 text-xs font-black uppercase tracking-widest">Legal</h3>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <a href="https://github.com/vudovn/antigravity-kit/blob/main/LICENSE" target="_blank" rel="noopener noreferrer" className="text-zinc-600 dark:text-zinc-400 hover:text-[#ccff00] transition-colors">
                                    License
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>

                {/* Bottom Bar */}
                <div className="pt-8 border-t border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                    {/* Copyright */}
                    <p className="text-[10px] text-zinc-600 dark:text-zinc-400">
                        © {new Date().getFullYear()} Antigravity Kit. All rights reserved.
                    </p>

                    <Link href="/privacy" className="text-[10px] text-zinc-600 dark:text-zinc-400 hover:text-[#ccff00]">
                        Privacy Strategy
                    </Link>
                </div>
            </div>
        </footer>
    );
}