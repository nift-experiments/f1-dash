"use client";

import { useEffect, useState } from "react";
import moment from "moment";
const { utc } = moment;

import Countdown from "@/components/schedule/Countdown";
import Round from "@/components/schedule/Round";

import { env } from "@/env";
import type { Round as RoundType } from "@/types/schedule.type";

export const getNext = async () => {
	try {
		const nextReq = await fetch(`${env.API_URL}/api/schedule/next`, {
			cache: "no-store",
		});
		const next: RoundType = await nextReq.json();

		return next;
	} catch (e) {
		console.error("error fetching next round", e);
		return null;
	}
};

export default function NextRound() {
	const [next, setNext] = useState<RoundType | null | undefined>(undefined);

	useEffect(() => {
		getNext().then(setNext);
	}, []);

	if (next === undefined) {
		return <div className="grid h-44 grid-cols-1 gap-8 sm:grid-cols-2"><div className="h-full w-full animate-pulse rounded-md bg-zinc-800" /><div className="h-full w-full animate-pulse rounded-md bg-zinc-800" /></div>;
	}

	if (!next) {
		return (
			<div className="flex h-44 flex-col items-center justify-center">
				<p>No upcoming weekend found</p>
			</div>
		);
	}

	const nextSession = next.sessions.filter((s) => utc(s.start) > utc() && s.kind.toLowerCase() !== "race")[0];
	const nextRace = next.sessions.find((s) => s.kind.toLowerCase() == "race");

	return (
		<div className="grid grid-cols-1 gap-8 sm:grid-cols-2">
			{nextSession || nextRace ? (
				<div className="flex flex-col gap-4">
					{nextSession && <Countdown next={nextSession} type="other" />}
					{nextRace && <Countdown next={nextRace} type="race" />}
				</div>
			) : (
				<div className="flex flex-col items-center justify-center">
					<p>No upcoming sessions found</p>
				</div>
			)}

			<Round round={next} />
		</div>
	);
}
