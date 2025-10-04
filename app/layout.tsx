import "../styles/globals.css";
import type { ReactNode } from "react";

export const metadata = {
    title: "SABUN",
    description: "AI-assisted line-by-line proofreading with diff and accept/reject",
};

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="ja">
			<body className="min-h-dvh">
                <div id="modal-root" />
				{children}
			</body>
		</html>
	);
}
