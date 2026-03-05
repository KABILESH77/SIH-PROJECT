import { KolamEditor } from '@/components/KolamEditor';
import { Suspense } from 'react';

export default function Home() {
	return (
		<div className="min-h-screen" style={{ background: '#1a1a1a' }}>
			<Suspense fallback={
				<div className="flex items-center justify-center min-h-screen" style={{ background: '#1a1a1a', color: '#ffffff' }}>
					<div className="text-lg">Loading kolam editor...</div>
				</div>
			}>
				<KolamEditor />
			</Suspense>
		</div>
	);
}
