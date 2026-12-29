import moment from "moment";
const { utc } = moment;

export const utcToLocalMs = (utcDateString: string): number => {
	return utc(utcDateString).local().valueOf();
};
