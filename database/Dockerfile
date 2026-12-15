FROM postgres:19

COPY entrypoint.sh /entrypoint.sh
COPY sql/ /opt/hub/
RUN chmod +x /entrypoint.sh

ENTRYPOINT ["/entrypoint.sh"]
