// The title bar (`TitleBarView`): Pi Roam's own, without the account where the list's foot already shows the person.

import type { TitleBarViewProps } from "@earendil-works/pi-roam/v1/web/chrome";

export function QuietTitleBar(props: TitleBarViewProps) {
	const { BuiltIn } = props;
	return <BuiltIn {...props} account={props.form === "row" ? null : props.account} />;
}
