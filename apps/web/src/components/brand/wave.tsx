/**
 * Bølgen fra logoen, hentet fra `src/assets/brand/animated_wave.svg`.
 *
 * Den animerte SVG-en bruker masker og globale CSS-regler for å tegne
 * strøkene. Her er bare de to ferdige formene igjen (samme `d`-data, uten
 * maske og uten id-er), så komponenten kan brukes flere steder på samme side
 * uten at id-er kolliderer.
 *
 * Fargen kommer fra designtokens, ikke hardkodede hex-verdier. Den statiske
 * SVG-fila med hex-verdier ligger i `src/assets/brand/wave.svg` for bruk
 * utenfor React.
 *
 * Animasjonen er den samme penselstreken som før (se `globals.css`): først
 * det turkise, så det lilla. `animated={false}` gir en helt statisk bølge,
 * brukt i kortdekorasjonen.
 */

const VIEW_WIDTH = 1086;
const VIEW_HEIGHT = 363;

const TURQUOISE =
	"M968,6 L887,87 L857,113 L823,139 L781,166 L737,190 L693,210 L659,222 L622,230 L613,230 L603,232 L551,232 L550,231 L530,230 L472,220 L376,196 L324,185 L271,178 L226,177 L225,178 L196,179 L170,183 L135,192 L112,200 L89,210 L55,228 L25,248 L19,254 L22,254 L39,245 L63,235 L103,223 L148,216 L189,215 L190,216 L220,217 L264,224 L309,234 L384,255 L438,268 L482,276 L517,280 L556,281 L557,280 L587,279 L634,271 L663,263 L668,263 L703,255 L728,246 L756,232 L781,216 L817,187 L845,160 L882,119 L943,42 L963,15 Z";

const LILAC =
	"M970,95 L968,95 L945,128 L924,153 L887,190 L853,218 L827,236 L788,258 L743,277 L702,290 L652,301 L600,308 L570,309 L569,310 L488,310 L487,309 L468,309 L456,307 L445,307 L397,301 L356,294 L306,283 L311,286 L333,292 L349,298 L406,313 L452,322 L521,330 L611,331 L612,330 L642,329 L707,321 L769,309 L806,296 L836,280 L862,261 L885,239 L912,206 L936,168 L957,126 Z";

export function Wave({
	className,
	animated = true,
}: {
	className?: string;
	animated?: boolean;
}) {
	return (
		<svg
			aria-hidden="true"
			className={`h-auto w-full${className ? ` ${className}` : ""}`}
			fill="none"
			viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
		>
			<path
				className={animated ? "animate-wave-paint" : undefined}
				d={TURQUOISE}
				fill="var(--brand-turquoise)"
			/>
			<path
				className={
					animated ? "animate-wave-paint animate-wave-paint-late" : undefined
				}
				d={LILAC}
				fill="var(--brand-lilac)"
			/>
		</svg>
	);
}
