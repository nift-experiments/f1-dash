"use client";

import { useEffect, useState } from "react";

import Round from "@/components/schedule/Round";

import type { Round as RoundType } from "@/types/schedule.type";

import { env } from "@/env";

export const getSchedule = async () => {
	try {
		const scheduleReq = await fetch(`${env.API_URL}/api/schedule`, {
			cache: "no-store",
		});
		const schedule: RoundType[] = await scheduleReq.json();

		return schedule;
	} catch (e) {
		console.error("error fetching schedule", e);
		return null;
	}
};

export default function Schedule() {
	const [schedule, setSchedule] = useState<RoundType[] | null | undefined>(undefined);

	useEffect(() => {
		getSchedule().then(setSchedule);
	}, []);

	if (schedule === undefined) {
		return (
			<div className="mb-20 grid grid-cols-1 gap-8 md:grid-cols-2">
				{Array.from({ length: 6 }).map((_, i) => (
					<div key={`schedule.loading.${i}`} className="h-32 w-full animate-pulse rounded-md bg-zinc-800" />
				))}
			</div>
		);
	}

	if (!schedule) {
		return (
			<div className="flex h-44 flex-col items-center justify-center">
				<p>Schedule not found</p>
			</div>
		);
	}

	const next = schedule.filter((round) => !round.over)[0];

	return (
		<div className="mb-20 grid grid-cols-1 gap-8 md:grid-cols-2">
			{schedule.map((round, roundI) => (
				<Round nextName={next?.name} round={round} key={`round.${roundI}`} />
			))}
		</div>
	);
}
