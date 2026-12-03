package fl.ik
{
   import flash.display.*;
   import flash.events.*;
   import flash.geom.*;
   import flash.net.*;
   import flash.utils.Timer;
   
   public class IKManager extends EventDispatcher
   {
      
      private static var m_treeArray:* = new Array();
      
      private static var m_stageListening:Boolean = false;
      
      private static var m_stage:DisplayObjectContainer = null;
      
      private static var m_endEffector:IKJoint = null;
      
      private static var m_ccd:IKMover = null;
      
      private static var m_physicsTimer:Timer = null;
      
      private static var m_lastPhysicsTime:uint = 0;
      
      public function IKManager()
      {
         super();
      }
      
      internal static function loadXMLFromFile(param1:String, param2:Stage) : *
      {
         m_stage = param2;
         var _loc3_:URLLoader = new URLLoader();
         _loc3_.addEventListener(Event.COMPLETE,xmlLoadFunc);
         _loc3_.load(new URLRequest(param1));
      }
      
      public static function loadXMLFromString(param1:String, param2:Stage) : *
      {
         var ik:XML = null;
         var xmlStr:String = param1;
         var stage:Stage = param2;
         m_stage = stage;
         try
         {
            ik = new XML(xmlStr);
            parseXML(ik);
         }
         catch(e:TypeError)
         {
            trace("exception in xmlLoadFromString: " + e.message);
         }
      }
      
      public static function loadXMLFromStringForArmature(param1:String, param2:DisplayObjectContainer) : IKArmature
      {
         var ik:XML = null;
         var xmlStr:String = param1;
         var container:DisplayObjectContainer = param2;
         try
         {
            ik = new XML(xmlStr);
            return parseXMLForArmature(ik,container);
         }
         catch(e:TypeError)
         {
            trace("exception in loadXMLFromStringForArmature: " + e.message);
         }
         return null;
      }
      
      private static function xmlLoadFunc(param1:Event) : void
      {
         var ik:XML = null;
         var event:Event = param1;
         try
         {
            ik = new XML(event.target.data);
            parseXML(ik);
         }
         catch(e:TypeError)
         {
            trace("exception in xmlLoadFunc: " + e.message);
         }
      }
      
      private static function parseXML(param1:XML) : void
      {
         var bridgeTree:XML = null;
         var ik:XML = param1;
         try
         {
            for each(bridgeTree in ik.elements())
            {
               parseXMLForArmature(bridgeTree);
            }
         }
         catch(e:Error)
         {
            IKUtils.error("IKManager::loadXML: " + e.message);
         }
      }
      
      private static function parseXMLForArmature(param1:XML, param2:DisplayObjectContainer = null) : IKArmature
      {
         var ikTree:IKArmature = null;
         var treeName:String = null;
         var count:int = 0;
         var bridgeTreeNode:XML = null;
         var bridgeTree:XML = param1;
         var container:DisplayObjectContainer = param2;
         try
         {
            treeName = bridgeTree.attribute("name");
            IKUtils.print("ik tree name: " + treeName);
            ikTree = new IKArmature(treeName);
            IKUtils.incTraceIndent();
            count = 0;
            for each(bridgeTreeNode in bridgeTree.elements())
            {
               IKUtils.print("bridgeTreeNode " + count++ + ", " + bridgeTreeNode.name());
               if(bridgeTreeNode.name() == "BridgeNodes")
               {
                  IKUtils.print("Bridge tree nodes");
                  IKUtils.incTraceIndent();
                  ikTree.loadXML(bridgeTreeNode);
                  if(container != null)
                  {
                     ikTree.registerElements(container);
                  }
                  else if(m_stage != null)
                  {
                     ikTree.registerElements(m_stage);
                  }
                  addTree(ikTree);
                  IKUtils.decTraceIndent();
               }
            }
         }
         catch(e:Error)
         {
            IKUtils.error("IKManager::parseXMLForArmature: " + e.message);
            ikTree = null;
         }
         IKUtils.decTraceIndent();
         return ikTree;
      }
      
      internal static function armatureCount() : int
      {
         return m_treeArray.length;
      }
      
      public static function get numArmatures() : int
      {
         return armatureCount();
      }
      
      internal static function addTree(param1:IKArmature) : void
      {
         m_treeArray.push(param1);
      }
      
      public static function setStage(param1:DisplayObjectContainer) : void
      {
         m_stage = param1;
      }
      
      public static function getArmatureAt(param1:int) : IKArmature
      {
         var _loc2_:int = armatureCount();
         if(param1 < 0 || param1 >= _loc2_)
         {
            return null;
         }
         param1 = _loc2_ - param1 - 1;
         return m_treeArray[param1];
      }
      
      public static function getArmatureByName(param1:String) : IKArmature
      {
         var _loc4_:* = undefined;
         var _loc2_:int = armatureCount();
         var _loc3_:* = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = getArmatureAt(_loc3_);
            if(_loc4_.getName() == param1)
            {
               return _loc4_;
            }
            _loc3_++;
         }
         return null;
      }
      
      internal static function enumJoints(param1:Object) : *
      {
         var _loc4_:IKArmature = null;
         var _loc5_:IKNode = null;
         var _loc6_:IKSubTree = null;
         var _loc2_:int = armatureCount();
         var _loc3_:* = 0;
         while(_loc3_ < _loc2_)
         {
            _loc4_ = getArmatureAt(_loc3_);
            _loc5_ = _loc4_.getRootNode();
            if(_loc5_ != null)
            {
               _loc6_ = _loc5_.getSubTree();
               if(_loc6_ != null)
               {
                  _loc6_.enumNodes(param1);
               }
            }
            _loc3_++;
         }
      }
      
      public static function trackIKArmature(param1:IKArmature, param2:Boolean = true) : void
      {
         var trackArray:* = undefined;
         var nodeCallbackFunc:Function = null;
         var subTree:IKSubTree = null;
         var theTree:IKArmature = param1;
         var enable:Boolean = param2;
         nodeCallbackFunc = function(param1:IKJoint):*
         {
            var _loc3_:DisplayObject = null;
            var _loc4_:int = 0;
            var _loc5_:Boolean = false;
            var _loc6_:* = undefined;
            var _loc2_:IKSubTree = param1.getSubTree();
            if(_loc2_ != null)
            {
               _loc3_ = null;
               if(_loc2_.getType() == "symbol")
               {
                  _loc3_ = param1.getInstance();
               }
               else if(_loc2_.getType() == "shape")
               {
                  _loc3_ = IKShapeTree(_loc2_).getInstance();
               }
               if(_loc3_ != null)
               {
                  _loc4_ = int(trackArray.length);
                  _loc5_ = false;
                  _loc6_ = 0;
                  while(_loc6_ < _loc4_)
                  {
                     if(trackArray[_loc6_] == _loc3_)
                     {
                        _loc5_ = true;
                        break;
                     }
                     _loc6_++;
                  }
                  if(!_loc5_)
                  {
                     trackArray.push(_loc3_);
                     trackIKObject(_loc3_,enable);
                  }
               }
            }
         };
         trackArray = new Array();
         var root:IKNode = theTree.getRootNode();
         if(root != null)
         {
            subTree = root.getSubTree();
            if(subTree != null)
            {
               subTree.enumNodes(nodeCallbackFunc);
            }
         }
      }
      
      public static function trackAllArmatures(param1:Boolean = true) : void
      {
         var trackArray:* = undefined;
         var objArray:Array = null;
         var nodeCallbackFunc:Function = null;
         var enable:Boolean = param1;
         nodeCallbackFunc = function(param1:IKJoint):*
         {
            var _loc3_:DisplayObject = null;
            var _loc4_:int = 0;
            var _loc5_:int = 0;
            var _loc6_:int = 0;
            var _loc7_:int = 0;
            var _loc8_:Boolean = false;
            var _loc9_:* = undefined;
            var _loc2_:IKSubTree = param1.getSubTree();
            if(_loc2_ != null)
            {
               _loc3_ = null;
               if(_loc2_.getType() == "symbol")
               {
                  _loc3_ = param1.getInstance();
               }
               else if(_loc2_.getType() == "shape")
               {
                  _loc3_ = IKShapeTree(_loc2_).getInstance();
               }
               _loc4_ = int(objArray.length);
               if(_loc3_ != null && m_stage != null)
               {
                  IKUtils.findAllElementsWithName(m_stage,_loc3_.name,objArray);
               }
               if(_loc4_ == objArray.length)
               {
                  objArray.push(_loc3_);
               }
               _loc5_ = int(objArray.length);
               _loc6_ = 0;
               while(_loc6_ < _loc5_)
               {
                  _loc3_ = objArray[_loc6_];
                  _loc7_ = int(trackArray.length);
                  _loc8_ = false;
                  _loc9_ = 0;
                  while(_loc9_ < _loc7_)
                  {
                     if(trackArray[_loc9_] == _loc3_)
                     {
                        _loc8_ = true;
                        break;
                     }
                     _loc9_++;
                  }
                  if(!_loc8_)
                  {
                     trackArray.push(_loc3_);
                     trackIKObject(_loc3_,enable);
                  }
                  _loc6_++;
               }
            }
         };
         trackArray = new Array();
         objArray = new Array();
         enumJoints(nodeCallbackFunc);
      }
      
      public static function trackIKObject(param1:DisplayObject, param2:Boolean = true) : *
      {
         if(param2)
         {
            param1.addEventListener(MouseEvent.MOUSE_DOWN,onMouseDownFunc);
         }
         else
         {
            param1.removeEventListener(MouseEvent.MOUSE_DOWN,onMouseDownFunc);
         }
      }
      
      private static function onMouseDownFunc(param1:MouseEvent) : void
      {
         var _loc5_:* = undefined;
         var _loc6_:IKArmature = null;
         var _loc7_:DisplayObject = null;
         var _loc8_:DisplayObjectContainer = null;
         var _loc9_:DisplayObject = null;
         var _loc10_:Point = null;
         var _loc2_:Point = new Point(param1.localX,param1.localY);
         var _loc3_:DisplayObject = DisplayObject(param1.target);
         m_endEffector = null;
         var _loc4_:* = armatureCount();
         while(_loc3_ != null)
         {
            _loc5_ = 0;
            while(_loc5_ < _loc4_)
            {
               _loc6_ = getArmatureAt(_loc5_);
               m_endEffector = _loc6_.findJointForInstance(_loc3_,_loc2_);
               if(m_endEffector != null)
               {
                  if(m_stage != null && m_endEffector.getInstance() != _loc3_)
                  {
                     _loc7_ = _loc3_;
                     _loc8_ = _loc7_.parent;
                     _loc6_.registerElements(_loc8_);
                  }
                  break;
               }
               _loc5_++;
            }
            if(m_endEffector != null)
            {
               break;
            }
            if(_loc3_.transform.matrix != null)
            {
               _loc2_ = _loc3_.transform.matrix.transformPoint(_loc2_);
            }
            _loc3_ = _loc3_.parent;
         }
         if(m_endEffector != null)
         {
            if(_loc3_.stage != null)
            {
               _loc3_.stage.addEventListener(MouseEvent.MOUSE_MOVE,onMouseMoveFunc);
               _loc3_.stage.addEventListener(MouseEvent.MOUSE_UP,onMouseUpFunc);
            }
            _loc9_ = m_endEffector.getInstance();
            _loc10_ = new Point(param1.stageX,param1.stageY);
            if(_loc9_ != null && _loc9_.parent != null)
            {
               _loc10_ = _loc9_.globalToLocal(_loc10_);
               if(_loc9_.transform.matrix != null)
               {
                  _loc10_ = _loc9_.transform.matrix.transformPoint(_loc10_);
               }
            }
            m_ccd = new IKMover(m_endEffector,_loc10_);
            if(m_ccd.getPhysicsRoot() != null)
            {
               m_physicsTimer = new Timer(25);
               m_physicsTimer.addEventListener(TimerEvent.TIMER,physicsTimerFunc);
               m_lastPhysicsTime = new Date().time;
               m_physicsTimer.start();
            }
         }
      }
      
      private static function physicsTimerFunc(param1:Event) : *
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:IKSubTree = null;
         m_physicsTimer.stop();
         var _loc2_:* = new Date().time;
         if(_loc2_ - m_lastPhysicsTime > 10)
         {
            if(m_ccd != null && m_endEffector != null)
            {
               _loc3_ = 3;
               _loc4_ = 0;
               while(_loc4_ < _loc3_)
               {
                  m_ccd.applyPhysics();
                  _loc4_++;
               }
               _loc5_ = m_endEffector.getSubTree();
               _loc5_.draw();
            }
         }
         m_physicsTimer.start();
         m_lastPhysicsTime = _loc2_;
      }
      
      private static function onMouseMoveFunc(param1:MouseEvent) : void
      {
         var _loc2_:Point = null;
         var _loc3_:Point = null;
         var _loc4_:DisplayObject = null;
         var _loc5_:Point = null;
         if(param1.buttonDown && m_ccd != null)
         {
            if(m_physicsTimer != null)
            {
               m_physicsTimer.stop();
            }
            _loc2_ = null;
            _loc3_ = new Point(param1.stageX,param1.stageY);
            if(m_endEffector != null)
            {
               _loc4_ = m_endEffector.getInstance();
               if(_loc4_ != null && _loc4_.parent != null)
               {
                  _loc5_ = _loc4_.globalToLocal(_loc3_);
                  if(_loc4_.transform.matrix != null)
                  {
                     _loc2_ = _loc4_.transform.matrix.transformPoint(_loc5_);
                  }
                  else
                  {
                     _loc2_ = _loc5_.clone();
                  }
               }
            }
            m_ccd.moveTo(_loc2_);
            if(m_physicsTimer != null)
            {
               m_lastPhysicsTime = new Date().time;
               m_physicsTimer.start();
            }
         }
      }
      
      private static function onMouseUpFunc(param1:MouseEvent) : void
      {
         if(m_physicsTimer != null)
         {
            m_physicsTimer.stop();
            m_physicsTimer = null;
         }
         m_endEffector = null;
         m_ccd = null;
         param1.currentTarget.removeEventListener(MouseEvent.MOUSE_MOVE,onMouseMoveFunc);
         param1.currentTarget.removeEventListener(MouseEvent.MOUSE_UP,onMouseUpFunc);
      }
   }
}

