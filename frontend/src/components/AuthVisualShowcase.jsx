import { CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';

export default function AuthVisualShowcase({
  badgeText = 'Public Issue Reporting System',
  headlinePrefix = 'Building Better Communities,',
  headlineHighlight = 'Together.',
  caption = 'Every complaint matters. Every action creates change.',
}) {
  return (
    <div className="auth-visual-pane">
      <div className="auth-visual-card">
        <img
          src="/auth-infrastructure.jpg"
          alt="Public service engineers inspecting modern city road and smart street lighting at dusk"
          className="auth-visual-img"
        />
        <div className="auth-visual-scrim" />

        <div className="auth-showcase-top">
          <div className="auth-visual-badge">
            <ShieldCheck size={14} />
            {badgeText}
          </div>
          <div className="auth-visual-badge secondary">
            <Sparkles size={13} />
            Civic Infrastructure
          </div>
        </div>

        <div className="auth-glass-card">
          <h2 className="auth-visual-quote">
            {headlinePrefix}{' '}
            <span className="text-gradient-emerald">{headlineHighlight}</span>
          </h2>
          <p className="auth-visual-caption">{caption}</p>

          <div className="auth-visual-pills">
            <span className="auth-mini-pill emerald">
              <CheckCircle2 size={13} />
              Report Fast
            </span>
            <span className="auth-mini-pill blue">Track Live</span>
            <span className="auth-mini-pill pink">Verified Resolution</span>
          </div>
        </div>
      </div>
    </div>
  );
}
