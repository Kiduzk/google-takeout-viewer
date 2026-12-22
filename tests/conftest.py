import os
import tempfile

# parsers.py opens its database under the home folder at import time, so point
# home at a temporary folder first. Tests must never touch real parsed data.
_home = tempfile.TemporaryDirectory(ignore_cleanup_errors=True)
os.environ["HOME"] = os.environ["USERPROFILE"] = _home.name
