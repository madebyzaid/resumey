import re, requests

USERS = ["arcadianzaid"]
H = {"User-Agent": "zaid-script"}

def used_times(user):
    times = []
    archives = requests.get(f"https://api.chess.com/pub/player/{user}/games/archives", headers=H).json()["archives"]
    for url in archives:
        for g in requests.get(url, headers=H).json()["games"]:
            if g["time_class"] != "rapid" or g["time_control"] != "600":
                continue
            clks = re.findall(r"\[%clk (\d+):(\d+):([\d.]+)\]", g["pgn"])
            i_am_white = g["white"]["username"].lower() == user.lower()
            mine = clks[0::2] if i_am_white else clks[1::2]
            if not mine:
                continue
            hh, mm, ss = mine[-1]
            times.append(600 - (int(hh) * 3600 + int(mm) * 60 + float(ss)))
    return times

all_times = []
for u in USERS:
    t = used_times(u)
    all_times += t
    print(u, len(t), "games, avg", round(sum(t) / len(t) / 60, 2), "min")

print("TOTAL", len(all_times), "games, avg", round(sum(all_times) / len(all_times) / 60, 2), "min")