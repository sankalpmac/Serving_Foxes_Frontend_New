interface WelcomeCardProps {
  name: string;
  roleLabel: string;
}

const WelcomeCard = ({ name, roleLabel }: WelcomeCardProps) => {
  return (
    <div className="surface-panel p-6">
      <p className="text-sm text-muted-foreground">{roleLabel}</p>
      <h2 className="mt-1 font-display text-2xl font-semibold">Welcome, {name}</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        The dashboard figures will appear here once the dashboard API is built.
      </p>
    </div>
  );
};

export default WelcomeCard;
