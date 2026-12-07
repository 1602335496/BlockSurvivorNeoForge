# -*- coding: utf-8 -*-
"""方块幸存者 · 模组入口（服务端 / 客户端系统注册）"""

from mod.common.mod import Mod
import mod.client.extraClientApi as clientApi
import mod.server.extraServerApi as serverApi


@Mod.Binding(name="survivor", version="1.0.0")
class survivor(object):

    def __init__(self):
        pass

    @Mod.InitServer()
    def survivorServerInit(self):
        serverApi.RegisterSystem(
            "survivor",
            "survivor_server",
            "survivor.survivor_server.survivor_server"
        )

    @Mod.DestroyServer()
    def survivorServerDestroy(self):
        pass

    @Mod.InitClient()
    def survivorClientInit(self):
        clientApi.RegisterSystem(
            "survivor",
            "survivor_client",
            "survivor.survivor_client.survivor_client"
        )

    @Mod.DestroyClient()
    def survivorClientDestroy(self):
        pass
