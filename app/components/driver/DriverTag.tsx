import clsx from "clsx";

function luminance(hex: string) {
	const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) =>
		v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4),
	);
	return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}
function toHex(rgb: number[]) {
	return "#" + rgb.map((v) => Math.round(Math.min(255, Math.max(0, v))).toString(16).padStart(2, "0")).join("");
}
function colourOnWhite(value?: string) {
	if (!value) return undefined;
	const hex = "#" + value.replace(/^#/, "");
	if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return hex;
	const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
	let candidate = hex;
	for (let step = 0; step <= 20; step++) {
		if (1.05 / (luminance(candidate) + 0.05) >= 4.5) return candidate;
		candidate = toHex(rgb.map((c) => c * (1 - (step + 1) * 0.05)));
	}
	return "#000000";
}
function textOnTeam(value?: string) {
	if (!value) return undefined;
	const hex = "#" + value.replace(/^#/, "");
	if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return undefined;
	const lum = luminance(hex);
	const whiteContrast = 1.05 / (lum + 0.05);
	const blackContrast = (lum + 0.05) / 0.05;
	return blackContrast >= whiteContrast ? "#000000" : "#ffffff";
}

type Props = {
	teamColor: string;
	short: string;
	position?: number;
	className?: string;
};

export default function DriverTag({ position, teamColor, short, className }: Props) {
	return (
		<div
			id="walkthrough-driver-position"
			className={clsx(
				"flex w-fit items-center justify-between gap-0.5 rounded-lg bg-zinc-500 px-1 py-1 font-black",
				className,
			)}
			style={{ backgroundColor: `#${teamColor}`, color: textOnTeam(teamColor) }}
		>
			{position && <p className="px-1 text-xl leading-none">{position}</p>}

			<div className="flex h-min w-min items-center justify-center rounded-md bg-white px-1">
				<p className="font-mono text-zinc-500" style={{ ...(teamColor && { color: colourOnWhite(teamColor) }) }}>
					{short}
				</p>
			</div>
		</div>
	);
}
