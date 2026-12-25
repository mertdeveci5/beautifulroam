// The rail's foot (`RailFootView`): the person, whose menu holds what is used now and then, and beside them the Inbox
// and the list's own switch. In the collapsed rail the same three stand in a column.

import { IconButton, type IconButtonProps, Sidebar, Tooltip } from "@earendil-works/elanor-react";
import {
	CheckIcon,
	DockToRightIcon,
	HomeIcon,
	homePath,
	InboxIcon,
	Menu,
	PersonIcon,
	SettingsIcon,
	useLinkHref,
	useMe,
	useMessages,
} from "@earendil-works/pi-roam/v1/web";
import { MeModalRoute, PersonInitial } from "@earendil-works/pi-roam/v1/web/chrome";
import type { RailFootModel } from "@earendil-works/pi-roam/v1/web/coding";
import { useModalRouteHref } from "@earendil-works/pi-roam/v1/web/kit";
import type { ReactNode } from "react";
import { messages } from "../messages.ts";
import styles from "./person-foot.module.css";

export function PersonFoot({ model }: { readonly model: RailFootModel }) {
	const { t } = useMessages(messages);
	const { frame, inbox } = model;
	const collapsed = frame.kind === "sidebar" && frame.collapsed;
	const side = collapsed ? "inline-end" : "top";
	return (
		<div className={styles.foot} data-coding-rail-foot="" data-collapsed={collapsed ? "" : undefined}>
			<Person model={model} named={!collapsed} />
			{inbox === undefined ? null : (
				<FootButton
					aria-current={inbox.pressed ? "page" : undefined}
					aria-pressed={inbox.pressed}
					data-coding-inbox-entry=""
					label={inbox.label}
					onClick={inbox.toggle}
					side={side}
					tip={inbox.tip}
				>
					<span className={styles.inbox}>
						<InboxIcon />
						{inbox.waiting ? <span aria-hidden="true" className={styles.waiting} /> : null}
					</span>
				</FootButton>
			)}
			{frame.kind === "sidebar" ? (
				<Sidebar.Trigger
					aria-expanded={!collapsed}
					aria-label={t(collapsed ? "expand" : "collapse")}
					// biome-ignore lint/a11y/useValidAriaValues: it opens and closes the list, so it says expanded, not pressed.
					aria-pressed={undefined}
					className={styles.collapse}
					data-coding-rail-collapse=""
				>
					<DockToRightIcon aria-hidden="true" />
				</Sidebar.Trigger>
			) : null}
		</div>
	);
}

/** What the list can show besides sessions, in the menu's order. */
const SHOWN = [
	["none", "thingsNone"],
	["content", "thingsContent"],
	["all", "thingsAll"],
] as const;

/** The person signed in, and their menu. */
function Person({ model, named }: { readonly model: RailFootModel; readonly named: boolean }) {
	const { t } = useMessages(messages);
	const me = useMe();
	const profile = useModalRouteHref();
	const href = useLinkHref();
	const { settings, things } = model;
	if (me?.kind !== "person") return null;
	return (
		<Menu.Root>
			<Menu.Trigger
				render={
					<button
						aria-label={t("account", me.name)}
						className={styles.person}
						data-beautifulroam-person=""
						type="button"
					/>
				}
			>
				<PersonInitial name={me.name} size="small" />
				{named ? <span className={styles.name}>{me.name}</span> : null}
			</Menu.Trigger>
			<Menu.Portal>
				<Menu.Positioner align="start" side="top" sideOffset={6}>
					<Menu.Popup>
						<Menu.LinkItem href={profile(MeModalRoute)} icon={<PersonIcon />}>
							{t("profile")}
						</Menu.LinkItem>
						{settings === undefined ? null : (
							<Menu.Item
								closeOnClick
								data-coding-pi-settings={settings.pressed ? "on" : "off"}
								icon={<SettingsIcon />}
								onClick={settings.toggle}
							>
								{t("settings")}
							</Menu.Item>
						)}
						<Menu.LinkItem data-coding-pi-mark="" href={href(homePath([]))} icon={<HomeIcon />}>
							{t("home")}
						</Menu.LinkItem>
						<Menu.Separator />
						<Menu.Group>
							<Menu.GroupLabel>{t("showInList")}</Menu.GroupLabel>
							{SHOWN.map(([value, label]) => (
								<Menu.Item
									aria-current={things.shown === value}
									closeOnClick
									data-coding-things-choice={value}
									icon={<CheckIcon className={things.shown === value ? undefined : styles.unchecked} />}
									key={value}
									onClick={() => things.show(value)}
								>
									{t(label)}
								</Menu.Item>
							))}
						</Menu.Group>
					</Menu.Popup>
				</Menu.Positioner>
			</Menu.Portal>
		</Menu.Root>
	);
}

/** One of the foot's icon buttons, its tip beside the list where the list is collapsed. */
function FootButton({
	label,
	tip,
	side,
	children,
	...props
}: Omit<IconButtonProps, "children" | "density" | "hierarchy"> & {
	readonly label: string;
	readonly tip: string;
	readonly side: "top" | "inline-end";
	readonly children: ReactNode;
}) {
	return (
		<Tooltip.Root>
			<Tooltip.Trigger render={<IconButton aria-label={label} density="compact" hierarchy="tertiary" {...props} />}>
				{children}
			</Tooltip.Trigger>
			<Tooltip.Portal>
				<Tooltip.Positioner side={side}>
					<Tooltip.Popup>{tip}</Tooltip.Popup>
				</Tooltip.Positioner>
			</Tooltip.Portal>
		</Tooltip.Root>
	);
}
