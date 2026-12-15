/**
 * Den botaniske kvisten fra brandguiden (`botanical-sprig.svg`).
 *
 * Brukes som dekor i hjørner, ikke som innhold. Derfor tom `alt` og
 * `aria-hidden`: skjermlesere skal ikke annonsere den, og den skal ikke
 * lastes som en meningsbærende bilde. `width`/`height` er satt fra filens
 * egne mål, så nettleseren vet plassbehovet før bildet er hentet.
 */
export function Sprig({ className }: { className?: string }) {
	return (
		<img
			alt=""
			aria-hidden="true"
			className={className}
			decoding="async"
			height={1511}
			loading="lazy"
			src="/images/brand/decorative/botanical-sprig.svg"
			width={535}
		/>
	);
}
