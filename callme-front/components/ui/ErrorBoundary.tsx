"use client";

import { Component, type ReactNode } from "react";
import { Button } from "./Button";
import { useTranslations } from "next-intl";

function ErrorFallbackUI({ error, onReset }: { error?: Error; onReset: () => void }) {
  const t = useTranslations("errors");
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      <h2 className="mb-2 text-lg font-semibold text-foreground">
        {t("somethingWrong")}
      </h2>
      <p className="mb-6 text-sm text-muted">
        {error?.message || t("unexpectedError")}
      </p>
      <Button variant="outline" onClick={onReset}>
        {t("tryAgain")}
      </Button>
    </div>
  );
}

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <ErrorFallbackUI
          error={this.state.error}
          onReset={() => this.setState({ hasError: false })}
        />
      );
    }

    return this.props.children;
  }
}
