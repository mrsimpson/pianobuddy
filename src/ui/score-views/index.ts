// Chooses the view that fits the aids. A new view needs a component and a line here.
import type { Component } from "vue";
import type { Aids } from "../../core/progress/index.ts";
import BarView from "./BarView.vue";
import StaffView from "./StaffView.vue";

export const viewFor = (aids: Aids): Component => (aids.staves ? StaffView : BarView);
