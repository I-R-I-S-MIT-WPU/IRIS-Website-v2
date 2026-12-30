"use client";

import { Component, type ReactNode } from "react";

/** Renders nothing in place of children that crash, so the rest of the page keeps working. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
