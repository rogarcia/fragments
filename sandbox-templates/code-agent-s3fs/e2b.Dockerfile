FROM e2bdev/code-interpreter:latest

# Set environment for non-interactive installations
ENV DEBIAN_FRONTEND=noninteractive

# Install system dependencies
RUN apt-get update && apt-get install -y \
    curl \
    git \
    build-essential \
    expect \
    s3fs \
    && rm -rf /var/lib/apt/lists/*

# Install Claude CLI globally
RUN npm install -g @anthropic-ai/claude-code

# Create a wrapper script for Claude that handles TTY
RUN echo '#!/bin/bash\n\
if [ -t 0 ]; then\n\
  exec claude "$@"\n\
else\n\
  # Create a temporary script file to avoid quoting issues\n\
  tmpfile=$(mktemp)\n\
  echo "#!/bin/bash" > "$tmpfile"\n\
  echo -n "claude" >> "$tmpfile"\n\
  for arg in "$@"; do\n\
    printf " %q" "$arg" >> "$tmpfile"\n\
  done\n\
  chmod +x "$tmpfile"\n\
  script -q -c "$tmpfile" /dev/null | sed "s/\r$//" | sed "s/\x1b\[[0-9;]*m//g"\n\
  rm -f "$tmpfile"\n\
fi' > /usr/local/bin/claude-wrapper && \
chmod +x /usr/local/bin/claude-wrapper

# Create a symlink so 'claude' uses our wrapper when not in TTY
RUN mv $(which claude) $(which claude).original && \
    ln -s /usr/local/bin/claude-wrapper $(which claude)

# Reset frontend
ENV DEBIAN_FRONTEND=dialog
