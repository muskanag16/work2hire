class ResumeError(Exception):
    """An expected failure we want to show to the user (bad file, no text, ...).

    The status code and error code end up in the JSON response, so the frontend
    can show `message` as-is.
    """

    def __init__(self, status_code: int, code: str, message: str):
        super().__init__(message)
        self.status_code = status_code
        self.code = code
        self.message = message
