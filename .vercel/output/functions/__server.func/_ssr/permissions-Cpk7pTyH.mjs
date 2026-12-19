//#region node_modules/.nitro/vite/services/ssr/assets/permissions-Cpk7pTyH.js
var MATRIX = {
	viewer: ["view"],
	operations: [
		"view",
		"remark",
		"release",
		"exceptions"
	],
	finance_manager: [
		"view",
		"create",
		"remark",
		"amend",
		"release",
		"import",
		"reconcile",
		"exceptions",
		"charges"
	],
	treasury_head: [
		"view",
		"create",
		"remark",
		"amend",
		"release",
		"approve",
		"limits",
		"import",
		"reconcile",
		"exceptions",
		"charges"
	],
	cfo: [
		"view",
		"create",
		"remark",
		"amend",
		"release",
		"approve",
		"limits",
		"settings",
		"import",
		"reconcile",
		"exceptions",
		"charges"
	]
};
function can(role, action) {
	return MATRIX[role].includes(action);
}
function canApprove(checker, makerRole) {
	if (!can(checker, "approve")) return false;
	if (checker === makerRole) return false;
	return checker === "cfo" || checker === "treasury_head";
}
//#endregion
export { canApprove as n, can as t };
